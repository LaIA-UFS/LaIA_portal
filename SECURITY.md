# Segurança do portal

O repositório e o site são públicos. Antes de enviar um commit, revise o diff, os nomes dos arquivos, os metadados das imagens e a autorização para publicar cada retrato e perfil profissional. Registre a autorização em local privado. Não inclua cadastros, contatos pessoais, listas de presença, dados financeiros, planilhas, backups, credenciais ou dados de teste reais, nem em branches temporárias.

O portal só deve consumir conteúdos aprovados para divulgação. O LaIAMAP precisa filtrar os campos e verificar permissões no servidor antes da resposta. Filtrar no navegador não protege dados já transmitidos. Revise títulos, textos, créditos, fotos e anexos antes de disponibilizá-los. Nenhum segredo pode ser enviado ao cliente, inclusive por variáveis VITE_.

## Verificação antes de publicar

1. Execute npm ci, npm audit, npm run lint, npm test e npm run build.
2. Revise dist e a lista de arquivos públicos em vite.config.ts. Retire retratos de quem saiu da equipe e confira se as URLs antigas deixam de servir os arquivos.
3. Verifique o tema, o VLibras e a política de conteúdo. Alterações no script de tema de index.html exigem atualizar o hash SHA-256 em vercel.json.
4. Confira a versão publicada, a origem das notícias e os cabeçalhos de resposta.

## Relato privado

Envie um resumo para laia@dcomp.ufs.br com a página afetada e o horário. Não abra issue pública com dados pessoais ou segredos. Em caso de exposição, interrompa a divulgação, revogue credenciais atingidas e revise commits, branches, cópias, caches e implantações antigas. A remoção da versão atual não elimina o histórico.
