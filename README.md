# Studio Ana Luz Beauty

Site em português do Brasil para o catálogo, solicitações de atendimento e inscrições em cursos. Usa Next.js, TypeScript e Supabase. A agenda usa o fuso `America/Sao_Paulo`. O estúdio confirma os pedidos e trata dos pagamentos diretamente.

## Executar localmente

1. Use Node.js 22 e rode `npm ci`.
2. Crie um projeto Supabase. No SQL Editor, execute os três arquivos de `supabase/migrations` em ordem. A migração cria as tabelas, as funções da agenda, o bucket público de fotos e o catálogo do PDF.
3. Copie `.env.example` para `.env.local`. Preencha a URL do projeto e as chaves publishable e secret do Supabase. Também são aceitas as chaves legadas anon e service_role nos campos correspondentes. Mantenha a chave secret exclusivamente no servidor.
4. Em Authentication → Users no Supabase, crie a conta de Ana Luiza com senha e e-mail confirmado. Desative o cadastro público de contas se este projeto de autenticação for exclusivo do estúdio.
5. No SQL Editor, substitua o UUID pelo ID da conta criada e execute:

   ```sql
   insert into public.administrators (id) values ('UUID-DA-CONTA');
   ```

6. Rode `npm run dev`. Acesse `http://localhost:3000` para o site e `http://localhost:3000/admin` para o painel. Use `npm run check` para validar os tipos e `npm run build` para preparar produção.

O catálogo inicial também abre sem as credenciais. Enviar pedidos e entrar no painel requerem o banco configurado.

### PowerShell sem Node.js no PATH

Se estiver usando o Node.js portátil preparado nos testes, ative-o na janela atual e use `npm.cmd`:

```powershell
$studioNode = Join-Path $env:TEMP 'studio-node-runtime\node-v22.16.0-win-x64'
$env:Path = "$studioNode;$env:Path"
npm.cmd --version
npm.cmd ci
npm.cmd run dev
```

A alteração vale apenas para essa janela. Se a pasta temporária tiver sido removida, instale o Node.js 22 e abra outra janela do PowerShell.

## Configurar o estúdio

- Cadastre os dias e turnos reais. Para intervalos, salve duas faixas com um espaço entre elas. Dias sem faixas ficam fechados.
- Preencha cidade, UF e WhatsApp do estúdio com código 55 e DDD. Confira o endereço predefinido.
- Cadastre os cursos com seus valores, durações, fotos, datas e vagas. Uma vaga corresponde a uma aula individual. Datas publicadas reservam o horário da Ana Luiza na agenda mesmo antes da primeira inscrição.
- Use o catálogo e a galeria para substituir ou complementar as fotos iniciais.

## Conferir os fluxos

- Defina um turno em uma data futura e faça uma solicitação. Confira o status Pendente no painel e tente ocupar o mesmo horário com outro atendimento.
- Publique um curso com duas vagas. Envie duas inscrições, tente uma terceira e consulte a agenda de serviços para conferir o intervalo bloqueado.
- Cancele um pedido para conferir a liberação da vaga ou horário. O horário de uma aula continua reservado enquanto a data estiver publicada.
- Para publicar, use um ambiente que execute o servidor Next.js e configure as mesmas variáveis de ambiente de forma privada.
