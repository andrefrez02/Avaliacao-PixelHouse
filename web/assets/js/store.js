/* Mock do banco: o que era MySQL (tb_usuarios) agora vive no localStorage.
   Os campos espelham a classe Usuario de PixelHouse/Classes/Classes.cs e as
   colunas de pixelhouse_tb_usuarios.sql (id, nome, dataNascimento, email, senha).
   Cada metodo abaixo corresponde a um metodo de PixelHouse/Models/DataModel.cs. */

const CHAVE_USUARIOS = "pixelhouse:usuarios";
const CHAVE_LOGIN = "pixelhouse:LoginId";

/* Mesmas linhas do dump pixelhouse_tb_usuarios.sql. Os ids comecam em 2 porque o
   dump tem AUTO_INCREMENT=5 com o registro 1 ja removido. DataNascimento e'
   timestamp no MySQL, guardado aqui no mesmo formato "yyyy-MM-dd HH:mm:ss". */
const SEED_USUARIOS = [
  {
    Id: "2",
    Nome: "André",
    DataNascimento: "2002-02-22 03:00:00",
    Email: "andre@teste.com",
    Senha: "123",
  },
  {
    Id: "3",
    Nome: "usuario 2",
    DataNascimento: "2024-05-02 03:00:00",
    Email: "andre2@teste.com",
    Senha: "123",
  },
  {
    Id: "4",
    Nome: "usuario 3",
    DataNascimento: "2024-05-02 03:00:00",
    Email: "andre3@teste.com",
    Senha: "123",
  },
];

function ler(chave, seed) {
  const bruto = localStorage.getItem(chave);
  if (bruto === null) {
    localStorage.setItem(chave, JSON.stringify(seed));
    return JSON.parse(JSON.stringify(seed));
  }
  try {
    return JSON.parse(bruto);
  } catch {
    localStorage.setItem(chave, JSON.stringify(seed));
    return JSON.parse(JSON.stringify(seed));
  }
}

function gravar(chave, valor) {
  localStorage.setItem(chave, JSON.stringify(valor));
}

/* Faz o papel do AUTO_INCREMENT da tb_usuarios. */
function proximoId(lista) {
  return String(lista.reduce((max, u) => Math.max(max, Number(u.Id) || 0), 0) + 1);
}

const store = {
  /* DataModel.ListarUsuarios() */
  listarUsuarios: () => ler(CHAVE_USUARIOS, SEED_USUARIOS),

  /* DataModel.PesquisarUsuario(id) */
  pesquisarUsuario(id) {
    return ler(CHAVE_USUARIOS, SEED_USUARIOS).find((u) => u.Id === String(id)) || null;
  },

  /* DataModel.CadastrarUsuario(parametros) devolve o LAST_INSERT_ID().
     A coluna email tem UNIQUE KEY no banco. No original o erro do MySQL voltava
     como texto e o LoginController tratava esse texto como um id valido, ou seja,
     mandava o visitante para a tela de login como se o cadastro tivesse dado
     certo. Aqui devolvemos null no e-mail repetido para a tela poder avisar. */
  cadastrarUsuario(usuario) {
    const usuarios = ler(CHAVE_USUARIOS, SEED_USUARIOS);
    if (usuarios.some((u) => u.Email === usuario.Email)) return null;
    usuario.Id = proximoId(usuarios);
    usuarios.push(usuario);
    gravar(CHAVE_USUARIOS, usuarios);
    return usuario.Id;
  },

  /* DataModel.AlterarUsuario(parametros, id) — update parcial, so os campos
     enviados. O LoginController nunca envia Email, por isso ele nao muda. */
  alterarUsuario(id, campos) {
    const usuarios = ler(CHAVE_USUARIOS, SEED_USUARIOS);
    const i = usuarios.findIndex((u) => u.Id === String(id));
    if (i === -1) return false;
    usuarios[i] = { ...usuarios[i], ...campos };
    gravar(CHAVE_USUARIOS, usuarios);
    return true;
  },

  /* DataModel.DeletarUsuario(id) — mesmas tres mensagens de retorno. */
  deletarUsuario(id) {
    const usuarios = ler(CHAVE_USUARIOS, SEED_USUARIOS);
    const restantes = usuarios.filter((u) => u.Id !== String(id));
    if (restantes.length === usuarios.length) return "Usuário não encontrado.";
    gravar(CHAVE_USUARIOS, restantes);
    return "Usuário deletado com sucesso.";
  },

  /* DataModel.LoginUsuario(email, senha) + o cookie "LoginId" que o
     LoginController gravava; aqui a sessao tambem mora no localStorage. */
  login(email, senha) {
    const achado = ler(CHAVE_USUARIOS, SEED_USUARIOS).find(
      (u) => u.Email === email && u.Senha === senha
    );
    if (!achado) return null;
    localStorage.setItem(CHAVE_LOGIN, achado.Id);
    return achado;
  },

  /* LoginController.Deslogar() expirava o cookie LoginId. */
  deslogar: () => localStorage.removeItem(CHAVE_LOGIN),

  usuarioLogado() {
    const id = localStorage.getItem(CHAVE_LOGIN);
    return id ? store.pesquisarUsuario(id) : null;
  },

  restaurar() {
    gravar(CHAVE_USUARIOS, SEED_USUARIOS);
    store.deslogar();
  },
};
