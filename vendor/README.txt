Para habilitar zxcvbn localmente para a versão sem build (formulario.html):

1) Baixe o arquivo minificado do zxcvbn e coloque aqui com o nome `zxcvbn.min.js`.
   Exemplo de fonte: https://github.com/dropbox/zxcvbn/releases

2) No arquivo `formulario.html`, adicione a linha abaixo ANTES de `main.js`:
   <script src="vendor/zxcvbn.min.js"></script>

3) Atualize a meta CSP se necessário (atualmente a CSP permite somente 'self' para scripts). Como o arquivo ficará local, será carregado normalmente.

Observação: Caso prefira, posso baixar e incluir o arquivo `zxcvbn.min.js` para você; confirme se quer que eu adicione a cópia local.