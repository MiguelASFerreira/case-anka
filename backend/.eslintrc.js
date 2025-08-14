module.exports = {
  parser: '@typescript-eslint/parser', 
  extends: [
    'plugin:@typescript-eslint/recommended', 
  ],
  parserOptions: {
    ecmaVersion: 2022, 
    sourceType: 'module', 
  },
  env: {
    node: true, 
    es2021: true,
  }
};