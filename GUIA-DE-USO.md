# SIGOA – Guia rápido de uso

O SIGOA ajuda ONGs a organizar animais, tratamentos, adoções e pessoas em um só lugar.

## 1. Entrar no sistema
1. Abra o endereço do site que a ONG passou para você.
2. Digite seu **usuário ou e-mail** e sua **senha** e clique em **Entrar**.
3. Sem login, nenhuma tela é mostrada. Para sair, use o botão **Sair** no menu lateral.

> Não tem acesso? Peça a quem administra o sistema para criar seu usuário ou enviar um convite.

### Esqueci a senha
1. Na tela de login, clique em **Esqueci a senha**.
2. Informe seu usuário ou e-mail e clique em **Enviar link**.
3. Abra o e-mail que chegou (veja também o **spam**), clique no botão e escolha uma nova senha (mínimo 8 caracteres).
4. Se o aviso disser que a recuperação não está configurada, peça ao administrador (ele precisa configurar o envio de e-mails, veja o `GUIA-NOVA-ONG.md`, Parte 7-B).

### Alterar minha senha
Já logado, abra **Alterar minha senha** no menu lateral, informe a senha atual e a nova senha duas vezes.

### Recebi um convite
Abra o link do e-mail (vale 7 dias e só funciona uma vez), escolha seu nome, usuário e senha e clique em **Criar acesso**. Depois entre normalmente.

## 2. Menu lateral
- **Painel geral**: números e gráficos da ONG (animais por raça, espécie, status, castração e adoções por mês).
- **Cadastro de animal**: lista de todos os animais, com pesquisa e filtros.
- **Pessoas**: adotantes, voluntários, veterinários e outros cargos.
- **Controle clínico**: quadro (kanban) dos tratamentos.
- **Adoções**: quadro (kanban) do processo de adoção.
- **Usuários** (só o administrador): criar usuários, convidar por e-mail e remover acessos.
- **Alterar minha senha**: troca a senha da sua conta.

## 3. Cadastrar um animal
1. Vá em **Cadastro de animal** e clique em **+ Cadastrar animal** (canto superior direito).
2. Preencha nome, espécie, raça, cor, **sexo (macho ou fêmea)**, datas e local do resgate. Em **espécie, raça e cor**, comece a digitar e escolha a sugestão (o sistema sugere o nome mais parecido). Se não existir, para raça e cor clique em **➕ Cadastrar**; para espécie use o botão **+ Nova espécie**. Não são aceitas datas no futuro nem anteriores a 30 anos.
3. **Castração**: se o animal não for castrado, o sistema calcula e preenche a data prevista sozinho.
4. Em **Doenças / deficiências**, adicione quantas precisar. Se o tipo não existir, use **Criar novo tipo**.
5. Em **Fotos**, clique em **Adicionar fotos** e escolha uma ou mais imagens (JPG, PNG, WEBP ou GIF; **só fotos, não há vídeos**). Elas são enviadas quando você salva. Clique em **⭐ Capa** na foto que deve aparecer no card no lugar do emoji (sem escolha, vale a primeira; sem foto, aparece o emoji do animal).
6. Em **Histórico médico**, registre consultas, vacinas, exames etc.
7. Clique em **Salvar**.

## 4. Lista de animais: status, pesquisa, filtros e páginas
- No topo de cada card aparece o **status** do animal: *Disponível para adoção*, *Em tratamento clínico*, *Em processo de adoção* ou *Adotado*.
- Use a **barra de pesquisa** (nome, raça, cor...) e os **filtros**: espécie, raça, cor, sexo, castrado ou não, doença/deficiência, idade e status. **Limpar filtros** volta tudo.
- Os animais aparecem em **páginas** (8 por página, os mais recentes primeiro; os mais antigos ficam nas páginas seguintes). Use **Anterior** e **Próxima**.
- Os quadros de **Controle clínico** e **Adoções** também têm pesquisa e filtros.

## 4.1. Ver ou editar um animal
- **Clique no card do animal** em qualquer tela para ver os dados, as fotos e o histórico médico. Clique em uma foto para abri-la maior.
- Dentro da janela, use **Editar** para alterar o cadastro.

## 5. Controle clínico e Adoções
- Arraste o card para outra coluna, ou use o seletor **Mover para**.
- Um animal só pode ter **um** tratamento ativo. Cards em **Concluído** somem do quadro depois de 24 horas.
- Animal em tratamento aparece em **Em tratamento clínico** nas Adoções.
- Ao concluir o tratamento, ele vai para **Em processo de adoção** (se tiver adotante) ou **Aguardando adoção**.
- Use **Vincular adotante** para ligar uma pessoa ao animal, mesmo durante o tratamento.
- **Animal devolvido ou adotante errado?** Abra o cadastro do animal (clique no card) ou o cadastro da pessoa (em Pessoas) e clique em **✏️ Editar / remover vínculo**. Você pode trocar o adotante, corrigir a data da adoção ou **remover o vínculo** (devolução): o animal volta para *Aguardando adoção* (ou *Em tratamento clínico*, se houver tratamento aberto), os lembretes de castração pendentes são apagados e a pessoa continua cadastrada.
- Ao mover um animal **não castrado** para **Adotado**, o sistema envia um e-mail ao adotante e à gestão avisando o mês da castração, com botões para adicionar o lembrete ao Google Agenda ou ao Outlook. Depois, o sistema envia o mesmo e-mail **2 semanas antes** e **no dia** da castração prevista. Cada aviso é enviado uma vez só, e os avisos param quando o animal é marcado como castrado.

## 6. Administrador e usuários
- O primeiro usuário do sistema é o **administrador**. Ele vê o menu **Usuários**, onde pode **convidar por e-mail** (link único) ou **criar o usuário na hora**.
- Os demais usuários veem e editam tudo, **menos** criar ou remover usuários.
- O administrador não pode ser removido pela tela.

## 7. Cadastrar pessoas
Em **Pessoas**, clique em **+ Cadastrar pessoa** (canto superior direito), preencha os dados e marque os cargos. Use a pesquisa e os filtros (cargo, adotante, fornecedor, tem ou não animal adotado). A lista aparece em páginas. **Clique na linha** da pessoa para ver o cadastro completo (inclusive os animais dela) e editar por lá. Na lista, o botão **🐾 Ver animais** mostra ou esconde os animais adotados.

## Dicas
- Se algo não carregar, atualize a página (Ctrl+F5).
- Não compartilhe seu login com outras pessoas.
- As fotos ficam hospedadas no imgbb e podem ser vistas por quem tiver o link. Não envie fotos de documentos ou de pessoas.

Feito por Mateus Frantz Schmidt
