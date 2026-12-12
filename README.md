# KEL AI CONSTRUCTION DESIGN

Java 17 + Spring Boot starter for the KEL AI CONSTRUCTION DESIGN project.

## Included features

- Account registration and sign-in.
- BCrypt password hashing and signed JWT bearer tokens.
- Protected current-user endpoint.
- Responsive browser workspace.
- Create, list and delete construction project briefs.
- Authenticated preliminary concept-brief generator for building, bridge, road, interior and other ideas.
- Each signed-in user can access only their own saved projects.
- H2 file database for local development.

## Run in IntelliJ IDEA

1. Install Java 17 or newer.
2. Open this repository in IntelliJ IDEA as a Maven project.
3. Wait for Maven dependencies to download.
4. Run `com.kelai.KelAiApplication`.
5. Open `http://localhost:8080` in your browser.
6. Register an account and save your first project.

## API endpoints

### Authentication
- `POST /api/auth/register` — JSON: `{"fullName":"Alex Example","email":"alex@example.com","password":"Use-A-Strong-Password"}`
- `POST /api/auth/login` — JSON: `{"email":"alex@example.com","password":"Use-A-Strong-Password"}`
- `GET /api/auth/me` — requires `Authorization: Bearer YOUR_TOKEN`

### Design concepts (requires a valid bearer token)
- `POST /api/design/generate` — accepts a category and prompt, then returns a structured early-stage concept brief. This is a template-based starter, not a live AI model.

### Projects (all require a valid bearer token)
- `GET /api/projects` — list the signed-in user's projects.
- `POST /api/projects` — create a project. JSON: `{"title":"Family home concept","category":"Building","location":"Nairobi, Kenya","brief":"A modern family home concept with shared living spaces."}`
- `DELETE /api/projects/{id}` — delete one of the signed-in user's projects.

The browser demo keeps the access token in memory only; refreshing the page signs the user out.

## Security notes

Passwords are stored as BCrypt hashes, not plain text. The default JWT signing key is for local development only. Before deployment, set a private random Base64 value in the `KELAI_JWT_SECRET` environment variable, use HTTPS, add rate limiting and email verification, and move to a production database. Never commit real passwords, keys or other secrets.

## Not included yet

Live AI model integration, automatic 2D/3D generation, structural engineering calculations, collaboration, file export and Android packaging are future milestones. Any real construction design must be checked by qualified local professionals before it is used for construction.
