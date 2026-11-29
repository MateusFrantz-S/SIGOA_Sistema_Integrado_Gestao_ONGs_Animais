# Avisos de castração por e-mail (Google Agenda e Outlook)

Para todo animal **adotado e ainda não castrado**, o sistema envia o **mesmo e-mail** ao adotante (se ele tiver e-mail cadastrado) e à pessoa responsável da ONG (`EMAIL_GESTOR`), com botões **Google Agenda** e **Outlook** e um arquivo `castracao.ics` (abre em qualquer calendário). São três avisos:

1. **Assim que o animal é adotado** (ao mover o card para *Adotado* em Adoções): informa o mês da castração.
2. **2 semanas antes** da data prevista de castração.
3. **No dia** da data prevista.

Cada aviso é enviado **uma vez só**. Quando o animal é marcado como *Castrado*, os avisos pendentes deixam de ser enviados. Se a adoção acontece quando faltam 14 dias ou menos, o e-mail da adoção vale como o aviso de 2 semanas.

Os avisos 2 e 3 saem por uma tarefa automática diária da Vercel (`/api/avisos-castracao`, 8h de Brasília, definida no `vercel.json`).

## 1. Instalar a biblioteca de e-mail (na pasta do projeto)
```bash
npm install
```
(o `nodemailer` já está no `package.json`).

## 2. Criar a senha de envio (exemplo com Gmail)
1. Na conta Google que vai enviar os e-mails, ative a **verificação em duas etapas**.
2. Acesse myaccount.google.com/apppasswords e crie uma **senha de app** (16 letras).
3. Use essa senha no `SMTP_PASS`. Nunca a senha normal da conta.
Se o Google não mostrar essa opção, use Brevo, Resend ou Mailgun (veja `GUIA-NOVA-ONG.md`, Parte 7-B).

## 3. Variáveis de ambiente
No `.env.local` e em **Vercel → Settings → Environment Variables** (sem `NEXT_PUBLIC_`, são secretas):

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu-email-da-ong@gmail.com
SMTP_PASS=senha-de-app-de-16-letras
EMAIL_REMETENTE="SIGOA <seu-email-da-ong@gmail.com>"
EMAIL_GESTOR=gestora@exemplo.com
NOME_ONG=Nome da sua ONG
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
CRON_SECRET=uma-senha-longa-inventada-por-voce
```
- `EMAIL_GESTOR` aceita vários e-mails separados por vírgula (todos recebem os mesmos avisos).
- `SUPABASE_SERVICE_ROLE_KEY` e `CRON_SECRET` são necessárias para a tarefa diária (2 semanas antes e no dia).

Depois de salvar as variáveis na Vercel, faça **Redeploy**. Rode também o `banco-de-dados/03-avisos-castracao.sql` no Supabase (cria a tabela que evita e-mails repetidos) e depois o `08-seguranca-login.sql`.

## 4. Testar
1. Cadastre um animal **não castrado** e um adotante **com e-mail**; vincule e mova o card para **Adotado**: chega o aviso da adoção.
2. Para testar os outros dois: em *Vercel → Settings → Cron Jobs*, clique em **Run** em `/api/avisos-castracao` com a data prevista do animal daqui a até 14 dias (aviso de 2 semanas) ou hoje (aviso do dia). A resposta mostra o que foi enviado.
3. Confira os e-mails (veja também o spam) e clique nos botões do calendário.

Observações: o adotante precisa ter e-mail no cadastro (senão só a gestão recebe). Gmail comum permite cerca de 500 envios por dia, mais que suficiente.
