# Lembrete de castração por e-mail (Google Agenda e Outlook)

Quando um animal **não castrado** é movido para **Adotado** em Adoções, o sistema envia um e-mail ao adotante e à gestão da ONG avisando o **mês** da castração, com botões **Google Agenda** e **Outlook** e um arquivo `castracao.ics` (abre em qualquer calendário, com alarme 7 dias e 1 dia antes). O e-mail é enviado uma vez por animal. Se o e-mail não estiver configurado, a adoção é salva normalmente e a tela avisa.

## 1. Instalar a biblioteca de e-mail (na pasta do projeto)
```bash
npm install nodemailer
npm install -D @types/nodemailer
```

## 2. Criar a senha de envio (exemplo com Gmail)
1. Na conta Google que vai enviar os e-mails, ative a **verificação em duas etapas**.
2. Acesse myaccount.google.com/apppasswords e crie uma **senha de app** (16 letras).
3. Use essa senha no `SMTP_PASS`. Nunca a senha normal da conta.

## 3. Variáveis de ambiente
Adicione no `.env.local` e, depois, em **Vercel → Settings → Environment Variables** (sem `NEXT_PUBLIC_` na frente: são secretas):

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu-email-da-ong@gmail.com
SMTP_PASS=senha-de-app-de-16-letras
EMAIL_REMETENTE="SIGOA <seu-email-da-ong@gmail.com>"
EMAIL_GESTOR=gestora@exemplo.com
NOME_ONG=Nome da sua ONG
```
`EMAIL_GESTOR` aceita vários e-mails separados por vírgula. Para Outlook/Microsoft 365 use `SMTP_HOST=smtp.office365.com` e a senha de app da conta.

Depois de salvar as variáveis na Vercel, faça um novo deploy (Deployments → Redeploy).

## 4. Testar
1. Cadastre um animal **não castrado** e um adotante **com e-mail**.
2. Vincule o adotante e mova o card para **Adotado**.
3. Confira os e-mails (veja também o spam) e clique nos botões do calendário.

Observações: o adotante precisa ter e-mail no cadastro (senão só a gestão recebe). Gmail comum permite cerca de 500 envios por dia, mais que suficiente.
