# PixelHouse — front estático

Versão só-front do PixelHouse, para publicar no Vercel. O projeto ASP.NET Core
original continua em [`../PixelHouse`](../PixelHouse) e não foi alterado.

## O que mudou em relação ao original

O MySQL (`tb_usuarios`) foi substituído por `localStorage`, em
[`assets/js/store.js`](assets/js/store.js). Os campos são os mesmos da classe
`Usuario` de `PixelHouse/Classes/Classes.cs` e das colunas de
`../pixelhouse_tb_usuarios.sql` (`id`, `nome`, `dataNascimento`, `email`, `senha`),
e cada método do store corresponde a um método de `PixelHouse/Models/DataModel.cs`.

As Razor views viraram HTML com render no cliente, preservando o mesmo markup e o
mesmo CSS: `assets/css/main.css` é cópia literal de `wwwroot/SASS/main.css`, e o
ícone de "voltar para o início" continua sendo o `wwwroot/Icones/home.svg` inline
(o CSS o pinta com `fill: currentcolor`, então ele precisa ser inline mesmo).
As imagens vêm de `assets/img/`, copiadas de `wwwroot/Imagens/`.

O único CSS novo é [`assets/css/demo.css`](assets/css/demo.css), com o rodapé de
demonstração e as mensagens de erro/sucesso. Ele não altera nenhuma regra do
original.

Três diferenças de comportamento, todas comentadas no código:

- **Os erros aparecem.** Os controllers originais calculavam uma variável `erro`
  mas nunca a mandavam para a view, então senha errada, senhas diferentes ou
  login inválido não davam retorno nenhum na tela. Aqui viram uma mensagem.
- **E-mail repetido é barrado.** A coluna `email` tem `UNIQUE KEY`, mas o
  original transformava o erro do MySQL em texto e tratava esse texto como um id
  válido — o visitante era mandado para o login como se o cadastro tivesse dado
  certo. O store devolve `null` e a tela avisa.
- **Sem sessão no servidor.** O cookie `LoginId` virou a chave
  `pixelhouse:LoginId` no `localStorage`. Telas que exigiam o cookie (Alterar,
  Deletar) redirecionam para o login em vez de quebrar.

As regras de negócio do original foram mantidas como estão, inclusive as
peculiares:

- O cadastro **não** faz login automático — ele devolve a tela de login, como no
  `return View("../Login/Login")`.
- Na alteração, a senha nova precisa ser diferente da atual, então **não dá para
  mudar só o nome ou só a data de nascimento**: toda alteração troca a senha.
- O e-mail é `disabled` na tela de alteração e nunca entra no `update`.
- Não existe tipo de conta / perfil de administrador neste projeto: a tabela tem
  só `id`, `nome`, `dataNascimento`, `email` e `senha`, e a listagem de usuários
  é pública, exatamente como na `Lista.cshtml`.

## Rodar local

```bash
cd web
python -m http.server 8125
```

Abra <http://127.0.0.1:8125>. Precisa ser servido por HTTP — abrir o `index.html`
direto pelo `file://` quebra os caminhos absolutos.

## Contas de demonstração

Vêm do próprio dump `pixelhouse_tb_usuarios.sql`:

| E-mail | Senha |
|---|---|
| andre@teste.com | 123 |
| andre2@teste.com | 123 |
| andre3@teste.com | 123 |

O botão **Restaurar dados de exemplo**, no rodapé, devolve o site ao estado
inicial.

## Telas

| Arquivo | View original | Rota original |
|---|---|---|
| [`index.html`](index.html) | `Views/Login/Lista.cshtml` | `/` e `/Login/Index` |
| [`login/login.html`](login/login.html) | `Views/Login/Login.cshtml` | `/Login/Login` |
| [`login/cadastrar.html`](login/cadastrar.html) | `Views/Login/Cadastrar.cshtml` | `/Login/Cadastrar` |
| [`login/alterar.html`](login/alterar.html) | `Views/Login/Alterar.cshtml` | `/Login/Alterar` |

Deslogar e Deletar não têm view própria no original (são ações que reaproveitam a
Lista e o Login); aqui são o botão "Deslogar" da home e o link "Deletar conta" da
tela de alteração.

`Views/Eventos/` e `Controllers/EventosController.cs` existem no repositório mas
estão fora do build (`<Compile Remove>` / `<Content Remove>` no `.csproj`) e
referenciam classes que não existem aqui — são restos do outro projeto e não
foram portados.

## Publicar no Vercel

O [`vercel.json`](../vercel.json) na raiz já aponta `outputDirectory` para `web/`,
então basta importar o repositório — sem build step, sem variável de ambiente.
Se preferir, dá para ignorar o `vercel.json` e definir **Root Directory = `web`**
nas configurações do projeto.

## Limitações

Os dados vivem no navegador de quem acessa: cada visitante começa com os mesmos
usuários de exemplo e o que ele cadastrar não aparece para mais ninguém. Limpar
os dados do site zera tudo. As senhas ficam em texto puro no `localStorage` —
como a demo não tem servidor nem dados reais, isso é aceitável aqui, mas não é um
modelo de autenticação para copiar.
