import { prisma } from "../lib/prisma";
import { parse } from "csv-parse";
import type { Readable } from "stream";

interface ImportProgress {
  total: number;
  processed: number;
  successful: number;
  failed: number;
  errors: Array<{ row: number; error: string; data?: any }>;
  status: "processing" | "completed" | "failed";
}

interface CSVRow {
  name: string;
  email: string;
  age: string;
  familyProfile: string;
  totalWealth: string;
}

export class ClientImportService {
  private progressMap = new Map<string, ImportProgress>();

  async importClientsFromCSV(
    csvStream: Readable,
    importId: string,
    onProgress?: (progress: ImportProgress) => void
  ): Promise<ImportProgress> {
    const progress: ImportProgress = {
      total: 0,
      processed: 0,
      successful: 0,
      failed: 0,
      errors: [],
      status: "processing",
    };

    this.progressMap.set(importId, progress);

    return new Promise((resolve, reject) => {
      const records: CSVRow[] = [];

      csvStream
        .pipe(
          parse({
            columns: true,
            skip_empty_lines: true,
            trim: true,
          })
        )
        .on("data", (record: CSVRow) => {
          records.push(record);
        })
        .on("end", async () => {
          try {
            progress.total = records.length;
            this.progressMap.set(importId, progress);
            onProgress?.(progress);

            for (let i = 0; i < records.length; i++) {
              const record = records[i];
              const rowNumber = i + 2;

              try {
                await this.processClientRecord(record, rowNumber);
                progress.successful++;
              } catch (error) {
                progress.failed++;
                progress.errors.push({
                  row: rowNumber,
                  error:
                    error instanceof Error
                      ? error.message
                      : "Erro desconhecido",
                  data: record,
                });
              }

              progress.processed++;
              this.progressMap.set(importId, progress);
              onProgress?.(progress);
            }

            progress.status = "completed";
            this.progressMap.set(importId, progress);
            onProgress?.(progress);
            resolve(progress);
          } catch (error) {
            progress.status = "failed";
            this.progressMap.set(importId, progress);
            reject(error);
          }
        })
        .on("error", (error) => {
          progress.status = "failed";
          this.progressMap.set(importId, progress);
          reject(error);
        });
    });
  }

  private async processClientRecord(
    record: CSVRow,
    rowNumber: number
  ): Promise<void> {
    const { name, email, age, familyProfile, totalWealth } = record;

    if (!name || !email || !age || !familyProfile) {
      throw new Error(`Dados obrigatórios faltando na linha ${rowNumber}`);
    }

    const ageNumber = parseInt(age, 10);
    if (isNaN(ageNumber) || ageNumber < 0 || ageNumber > 150) {
      throw new Error(`Idade inválida na linha ${rowNumber}: ${age}`);
    }

    const wealthNumber = totalWealth
      ? parseFloat(totalWealth.replace(/[^\d.-]/g, ""))
      : 0;
    if (isNaN(wealthNumber)) {
      throw new Error(
        `Patrimônio total inválido na linha ${rowNumber}: ${totalWealth}`
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error(`Email inválido na linha ${rowNumber}: ${email}`);
    }

    const existingClient = await prisma.client.findUnique({
      where: { email },
    });

    if (existingClient) {
      throw new Error(`Cliente com email ${email} já existe`);
    }

    await prisma.client.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        age: ageNumber,
        familyProfile: familyProfile.trim(),
        totalWealth: wealthNumber,
        status: "ACTIVE",
      },
    });
  }

  getProgress(importId: string): ImportProgress | undefined {
    return this.progressMap.get(importId);
  }

  clearProgress(importId: string): void {
    this.progressMap.delete(importId);
  }
}

export const clientImportService = new ClientImportService();
