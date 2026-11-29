# Banco de dados do SIGOA — o que cada arquivo faz

Esta pasta tem **8 arquivos**, numerados na ordem em que devem ser usados. Cada um cuida de **uma coisa só**.
Você **não precisa entender o conteúdo** deles: basta abrir, copiar tudo e colar no Supabase.

## Como usar cada arquivo (sempre igual)

1. Abra o seu projeto em **supabase.com**.
2. No menu da esquerda, clique em **SQL Editor** e depois em **New query**.
3. Abra o arquivo desta pasta, copie **todo** o texto e cole na janela do Supabase.
4. Clique em **Run**. Deve aparecer *Success*.
5. Passe para o próximo arquivo.

> Se aparecer erro vermelho, não se preocupe: nada foi estragado. Confira se você usou o arquivo certo e se seguiu a ordem. Todos podem ser rodados de novo sem problema.

## Os 8 arquivos

| Nº | Arquivo | Em uma frase | Obrigatório? |
|---|---|---|---|
| 1 | `01-tabelas-principais.sql` | Cria os "cadernos" do sistema: animais, pessoas, adoções, tratamentos e histórico médico | Sim |
| 2 | `02-fotos-animais.sql` | Permite guardar as fotos dos animais e escolher a foto de capa | Sim |
| 3 | `03-avisos-castracao.sql` | Registra os e-mails de castração já enviados, para não repetir | Sim |
| 4 | `04-listas-especie-raca-cor.sql` | Cria as listas de espécie, raça e cor (com sugestão ao digitar) e os emojis | Sim |
| 5 | `05-manter-ativo.sql` | Evita que o banco gratuito seja pausado por falta de uso | Sim |
| 6 | `06-usuarios-e-convites.sql` | Cria o controle de usuários: o primeiro vira administrador e pode convidar os outros | Sim — rode **depois** de criar o seu primeiro usuário |
| 7 | `07-um-tratamento-por-animal.sql` | Impede dois tratamentos ativos para o mesmo animal | Opcional (recomendado) |
| 8 | `08-seguranca-login.sql` | Tranca o banco: só quem fez login acessa os dados | Sim — **sempre o último** |

## Ordem na prática

- **Primeiro:** 1, 2, 3, 4 e 5.
- **Depois:** crie o seu primeiro usuário (Authentication → Users → Add user) e rode o 6.
- **Se quiser:** rode o 7.
- **Por último:** rode o 8, depois de testar o login no site.

## Quando o sistema ganhar uma versão nova

Se uma atualização trouxer um arquivo novo nesta pasta, rode **só o arquivo novo** e, em seguida, rode o **08** de novo.
