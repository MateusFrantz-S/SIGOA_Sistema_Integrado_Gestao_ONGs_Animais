# SIGOA — Sistema Integrado de Gestão para ONGs de Animais

Sistema web para ONGs de resgate de animais cuidarem de cadastros, tratamentos, adoções e pessoas em um só lugar.
**Criado por Mateus Frantz Schmidt (MFS).**

> ⚖️ **Código visível, mas NÃO é software livre.** Você pode instalar e usar o SIGOA de graça, **sem alterar o código**, na sua ONG ou projeto de proteção animal sem fins lucrativos. Alterar, copiar partes, remover as assinaturas "MFS", vender ou oferecer como serviço exige autorização do autor. Leia o arquivo [LICENSE](LICENSE).

## O que o sistema faz

- **Painel geral** com gráficos (animais por raça, espécie, status, castração e adoções por mês)
- **Cadastro de animais** com fotos (e foto de capa), status, doenças e deficiências, castração e histórico médico; sexo (macho/fêmea); espécie, raça e cor com sugestão ao digitar e emojis; pesquisa, filtros e páginas
- **Controle clínico** em quadro de cartões arrastáveis
- **Adoções** em quadro de cartões arrastáveis, com adotante vinculado
- **Pessoas** com um ou mais cargos (adotante, fornecedor...) e os animais de cada uma
- **Avisos de castração por e-mail** ao adotante e à gestão: ao adotar, 2 semanas antes e no dia, com lembrete para Google Agenda e Outlook
- **Login obrigatório**, convites por e-mail, recuperação de senha e administrador
- Funciona no computador e no celular

## Como instalar

O passo a passo completo, escrito para quem não é da área de TI, está em **[GUIA-NOVA-ONG.md](GUIA-NOVA-ONG.md)**. Em resumo:

1. Crie contas gratuitas no GitHub, Supabase, Vercel e imgbb.
2. No Supabase, rode os arquivos da pasta [`banco-de-dados/`](banco-de-dados/LEIA-ME.md), **na ordem numérica** (01 a 08).
3. Publique na Vercel preenchendo as variáveis de ambiente (modelo no arquivo `.env.example`).

Para quem vai **usar** o sistema no dia a dia: **[GUIA-DE-USO.md](GUIA-DE-USO.md)**.

## Tecnologia

Next.js · TypeScript · Supabase (banco PostgreSQL e login) · imgbb (fotos) · Vercel (hospedagem).

## Segurança

- Nunca envie o arquivo `.env.local` nem suas chaves para o GitHub (o `.gitignore` já protege).
- Rode o `08-seguranca-login.sql` antes de divulgar o endereço do site.
- Use senhas fortes e deixe desligado o cadastro aberto de usuários no Supabase.

## Autoria e direitos

© 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. Marca de autoria: `MFS-SIGOA-2026`.
Pedidos de autorização: perfil do autor no GitHub, [MateusFrantz-S](https://github.com/MateusFrantz-S).
