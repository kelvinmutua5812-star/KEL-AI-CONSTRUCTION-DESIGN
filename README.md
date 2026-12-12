# KEL AI CONSTRUCTION DESIGN

Java 17 + Spring Boot starter for the KEL AI CONSTRUCTION DESIGN project.

## Authentication milestone

This branch adds account registration and login, BCrypt password hashing, signed JWT bearer tokens, a protected current-user endpoint, a basic browser sign-in page, and a small signed-in dashboard. It uses an H2 file database for local development.

## Run in IntelliJ IDEA

1. Install Java 17 or newer.
2. Open this repository in IntelliJ IDEA and import it as a Maven project.
3. Wait for Maven dependencies to download.
4. Run `com.kelai.KelAiApplication`.
5. Open `http://localhost:8080` in your browser.

## API endpoints

- `POST /api/auth/register` — JSON body: `{"fullName":"Alex Example","email":"alex@example.com","password":"Use-A-Strong-Password"}`
- `POST /api/auth/login` — JSON body: `{"email":"alex@example.com","password":"Use-A-Strong-Password"}`
- `GET /api/auth/me` — requires `Authorization: Bearer YOUR_TOKEN`

The browser demo holds the access token in memory only; refreshing the page signs the user out.

## Security notes

Passwords are stored as BCrypt hashes, not plain text. The JWT signing key configured by default is only for local development. Before deployment, set a private random Base64 value in the `KELAI_JWT_SECRET` environment variable, use HTTPS, add rate limiting and email verification, and move to a production database. Do not commit real passwords, keys, or other secrets.

## Next milestones

AI model integration, 2D/3D design generation, construction project storage, owner/architect collaboration, and mobile packaging are not included yet. AI-generated construction concepts must be checked by qualified professionals before any real-world use.
