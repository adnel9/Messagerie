module.exports = {
    env: {
        browser: true,
        commonjs: true,
        es2021: true
      },    
    globals: {
      myCustomGlobal: "readonly"
    },
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType:"module"
  },
        rules: {
            // Vous pouvez ajouter des règles personnalisées ici si nécessaire
        }
    }
