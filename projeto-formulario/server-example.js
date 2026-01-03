// Exemplo simples de servidor Express com boas práticas de segurança
// NÃO use este exemplo em produção sem adaptações (ex.: armazenamento de sessão, TLS, logging)

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');

const app = express();
app.use(express.json());

// Cabeçalhos de segurança padrão
app.use(helmet());
// CSP via helmet (ajuste conforme necessidade)
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      frameAncestors: ["'none'"]
    }
  })
);

// Limitação de taxa simples
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use(limiter);

// Rota de cadastro com validação e sanitização
app.post('/submit',
  body('nome').trim().isLength({ min: 1 }).escape().withMessage('Nome é obrigatório'),
  body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
  body('senha').isLength({ min: 6 }).withMessage('A senha deve ter pelo menos 6 caracteres'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { nome, email, senha } = req.body;

    // Exemplo: hash da senha (bcrypt)
    try {
      const hashed = await bcrypt.hash(senha, 12);
      // Salvar usuário no banco: use consultas parametrizadas / ORM (nunca string-concat em SQL)
      // Exemplo: db.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [nome, email, hashed])

      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: 'Erro interno' });
    }
  }
);

app.listen(3000, () => console.log('Exemplo de servidor rodando na porta 3000'));
