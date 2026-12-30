# Diário do Clima

API REST com autenticação que consulta o clima atual de uma cidade e guarda um histórico para cada usuário. Acompanha um front-end simples em React.

**Tecnologias:** NestJS, TypeScript, MongoDB, Zod, JWT, Argon2id, Swagger e React.

## Projeto publicado

- Site: https://diario-do-clima.vercel.app
- Documentação da API (Swagger): https://desafio-make-it-simple.vercel.app/docs

A API e o front-end estão na Vercel, em dois projetos, e o banco está no MongoDB Atlas.

## API pública escolhida: Open-Meteo

Escolhi a [Open-Meteo](https://open-meteo.com/) pelo tema: o Brasil vem enfrentando altas temperaturas, associadas ao El Niño, e guardar o clima de cada pesquisa permite acompanhar isso ao longo do tempo.

Ela também não exige chave, o que facilita rodar o projeto. A integração faz duas chamadas: uma transforma o nome da cidade em coordenadas, e a outra busca o clima nessas coordenadas.

## Como rodar

### O que é preciso

- Node.js 22 (22.12 ou mais recente)
- MongoDB rodando localmente ou um endereço do MongoDB Atlas

### 1. API

Baixe o projeto e entre na pasta:

```bash
git clone https://github.com/rmendess/desafioMakeItSimple.git
cd desafioMakeItSimple
```

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Gere um segredo e cole o resultado em `JWT_SECRET`, no `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Inicie a API:

```bash
npm run start:dev
```

- API: http://localhost:3000
- Documentação (Swagger): http://localhost:3000/docs

### 2. Front-end

Em outro terminal, com a API rodando:

```bash
cd web
npm install
npm run dev
```

Abra http://localhost:5173.

### Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `MONGODB_URI` | Sim | Endereço do MongoDB |
| `JWT_SECRET` | Sim | Segredo que assina os tokens, com pelo menos 32 caracteres |
| `PORT` | Não | Porta da API. Padrão: `3000` |
| `JWT_EXPIRES_IN_SECONDS` | Não | Validade do token em segundos. Padrão: `3600` (1 hora) |

A API confere essas variáveis ao iniciar e não sobe se alguma estiver errada.

## Endpoints

| Método e rota | Token | O que faz |
| --- | --- | --- |
| `POST /auth/register` | Não | Cadastra um usuário |
| `POST /auth/login` | Não | Devolve um token JWT |
| `GET /weather?city=` | Sim | Consulta o clima atual, sem salvar |
| `POST /records` | Sim | Consulta o clima e salva no histórico do usuário |
| `GET /records` | Sim | Lista o histórico do usuário, do mais novo ao mais antigo |
| `DELETE /records/:id` | Sim | Exclui um registro do histórico do usuário |

### Exemplos

Os comandos abaixo são para Bash. No Windows, use o Git Bash ou o Swagger em `/docs`.

Cadastro:

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@example.com","password":"recife123"}'
```

Login:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@example.com","password":"recife123"}'
```

Guarde o `accessToken` recebido para usar nas próximas chamadas:

```bash
TOKEN="cole-o-token-aqui"
```

Clima atual:

```bash
curl "http://localhost:3000/weather?city=Recife" \
  -H "Authorization: Bearer $TOKEN"
```

```json
{
  "city": "Recife",
  "state": "Pernambuco",
  "country": "Brasil",
  "latitude": -8.05389,
  "longitude": -34.88111,
  "temperatureC": 27.5,
  "humidityPercent": 74,
  "windSpeedKmh": 10.9,
  "observedAt": "2026-12-29T00:30:00.000Z"
}
```

Salvar no histórico:

```bash
curl -X POST http://localhost:3000/records \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"city":"Recife"}'
```

Listar o histórico:

```bash
curl http://localhost:3000/records \
  -H "Authorization: Bearer $TOKEN"
```

Excluir um registro, usando o `id` que aparece na listagem (responde `204`, sem conteúdo):

```bash
curl -X DELETE http://localhost:3000/records/cole-o-id-aqui \
  -H "Authorization: Bearer $TOKEN"
```

### Erros

Todos seguem o mesmo formato:

```json
{ "error": "Cidade não encontrada" }
```

| Código | Quando acontece |
| --- | --- |
| `400` | Dados inválidos ou ausentes |
| `401` | Token ausente, inválido ou expirado, ou login incorreto |
| `404` | Cidade ou registro não encontrado |
| `409` | E-mail já cadastrado |
| `500` | Falha na Open-Meteo ou erro inesperado |

## Organização

```text
src/
  auth/      cadastro, login e proteção das rotas
  users/     acesso aos usuários no banco
  weather/   comunicação com a Open-Meteo
  records/   histórico de cada usuário
  common/    validação e formato dos erros
  config/    variáveis de ambiente
test/        testes das rotas com banco real
web/         front-end em React
```

Cada parte se divide em controller (rotas), service (regras) e repository (acesso a dados), criados só onde há trabalho para eles.

### Decisões

- **Histórico como retrato do momento:** cada registro guarda o clima da hora em que foi salvo. A listagem não depende da Open-Meteo.
- **MongoDB:** cada registro é um documento completo, sempre lido inteiro. Se o sistema ganhasse muitas relações, um banco relacional seria mais adequado.
- **Rotas protegidas por padrão:** toda rota nova exige token, a menos que seja marcada como pública.
- **Usuário identificado pelo token:** um id enviado no corpo da requisição é ignorado, e só o dono consegue ver ou excluir um registro.
- **Argon2id nas senhas:** é a primeira recomendação da OWASP.

## Testes

```bash
npm test
npm run test:e2e
```

O segundo comando precisa do MongoDB em `127.0.0.1:27017` e usa um banco separado, `weather_records_test`. A Open-Meteo é simulada, então os testes não dependem da internet.

## O que ficou de fora e o que eu faria com mais tempo

- Mostrar a temperatura atual ao lado da que foi salva, para comparar.
- Guardar as respostas da Open-Meteo em cache por alguns minutos.
- Permitir escolher entre cidades com o mesmo nome. Hoje é usado o primeiro resultado.
- Paginar o histórico.
- Limitar as tentativas de login e permitir cancelar um token antes de ele expirar.
- Docker para subir a API e o banco com um comando.
