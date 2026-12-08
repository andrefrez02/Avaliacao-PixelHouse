# Avaliação Técnica — PixelHouse

Aplicação desenvolvida como avaliação técnica em um processo seletivo: cadastro e login de usuários e gestão de eventos.

**Stack:** C#, ASP.NET Core (.NET 6) MVC, Razor, MySQL.

## Demonstração

- Versão estática no Vercel: a pasta `web/` converte as telas Razor em HTML, com os dados simulados no navegador.
- Mais detalhes no meu portfólio: https://frezdev.com.br/estante/

## Como rodar

Requer .NET 6 e MySQL. Importe `pixelhouse_tb_usuarios.sql` e preencha a connection string em `PixelHouse/appsettings.json` com os dados do seu MySQL local.

> Projeto de avaliação, sem manutenção. Tem as mesmas limitações de segurança do meu [Caixa & Comanda](https://github.com/andrefrez02/CaixaComanda) (SQL concatenado, senha sem hash).
