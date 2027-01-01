---
title: Authentication and Sessions
subject: system-design
topic: authentication-and-security
source: "System Design Interview (Alex Xu)"
source_pages: [26, 27, 28]
printed_pages: []
status: in_review
---

# Authentication and Sessions

> **Interview focus:** Session or JWT, and **how do you log a user out** with each? Then password storage, and the difference between CSRF, XSS and CORS.

At a hotel, the front desk checks your passport once. That is **authentication** (who are you?). Then you get a key card. The card opens your room but not the kitchen. That is **authorization** (what may you do?). This note is about the passport and the card. Permissions are in [OAuth, OIDC and Authorization](./oauth-oidc-and-authorization.md).

Almost all of this note is **[Added]**. The source covers only where sessions are kept.

## The problem: HTTP forgets

[HTTP](../../cn/application-layer/http.md) is stateless. Each request must prove again who sent it. Sending the password every time would be dangerous, so the server gives you something temporary after login.

![A session ID is looked up in a shared store, while a JWT is checked with a public key](./assets/session-vs-jwt.svg)

## Session IDs

The server creates a long random ID, saves `abc123 = user 42` in a store, and sends the ID in a cookie.

Where to keep the store? If it is in **one server's memory**, every request of that user must return to that server (a **sticky session**), and if it dies, they are logged out. Put it in a **shared store** such as Redis, and any server can handle any request. That is the [stateless web tier](../compute-containers-and-delivery/stateless-compute-and-scaling.md).

## JWT

A **JSON Web Token** carries the facts inside it, and a signature proves that nobody changed them:

```text
header.payload.signature

payload: { "sub": "42", "role": "admin", "iss": "auth.example.com", "exp": 1798800000 }
```

Any service with the public key can check it, without asking a database. The payload is only **encoded, not encrypted**. Anyone can read it, so never put secrets in it.

| | Session ID | JWT |
| --- | --- | --- |
| The server stores | Every session | Nothing |
| Check | A lookup, about 1 ms | A signature check, in the CPU |
| **Log out now** | Delete the entry | **Hard**: valid until it expires |
| Role changed | Effective at once | Only in the next token |
| Size | Tiny | Hundreds of bytes on each request |
| Best for | Websites with one backend | Many services, APIs between companies |

> A sensible default for a normal web app: a session ID in a secure cookie, backed by Redis. "JWT because it scales" is weak, as one Redis node easily does 100,000 lookups per second.

## Access and refresh tokens

To limit the damage of a stolen JWT, use two tokens:

- **Access token:** lives 5 to 15 minutes, and is sent with every request.
- **Refresh token:** lives days or weeks, is stored by the server, and is used only to get a new access token.

Logging out deletes the refresh token, so access ends within minutes. With **rotation**, each refresh token works once. If an old one shows up again, somebody stole it: cancel the whole family.

## Storing passwords

Never store the password, and never encrypt it. Store a **slow, salted hash**.

- **Salt:** random data added for each user, so equal passwords get different hashes and prepared tables are useless.
- **Slow:** use **Argon2id**, scrypt or bcrypt. SHA-256 is **too fast**: a graphics card tries billions per second.
- **Extra layers:** limit login attempts ([Rate Limiting](./rate-limiting.md)), and offer a second factor or **passkeys**, which cannot be phished.
- **Same message** for a wrong user and a wrong password, so attackers cannot find out who has an account.

Hashing basics are in [Digital Signatures and Certificates](../../cn/network-security/digital-signatures-and-certificates.md).

## Three attacks, or two attacks and a rule

| | What happens | Defence |
| --- | --- | --- |
| **XSS** | The attacker's **script runs in your page**, for example through a comment | Escape output, use a Content Security Policy, `HttpOnly` cookies |
| **CSRF** | Another site makes your browser **send a request** to your bank, and the cookie goes along | `SameSite` cookies, CSRF tokens |
| **CORS** | Not an attack. A browser rule about which sites may **read** your API's replies | Allow only the origins you trust |

Cookie settings worth memorizing:

```text
Set-Cookie: sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400
```

- `HttpOnly`: scripts cannot read it.
- `Secure`: sent only over HTTPS.
- `SameSite=Lax`: not sent with cross-site POST requests.

**Where should a browser keep a token?** In an `HttpOnly` cookie. Anything in `localStorage` can be stolen by any XSS bug.

CORS does **not** protect your server. Tools like `curl` ignore it. It protects **users** in browsers.

## Key facts

- Authentication proves identity. Authorization decides permissions.
- Keep sessions in a shared store, so any server can handle any request.
- A JWT is signed, not encrypted, and is valid until it expires.
- Short access tokens plus stored refresh tokens make logout possible with JWTs.
- Hash passwords with a slow, salted algorithm such as Argon2id or bcrypt.
- Use `HttpOnly`, `Secure` and `SameSite` on session cookies.
- CORS is enforced by browsers and does not replace server-side checks.

## Commonly confused

- **Authentication vs authorization:** Authentication asks who you are. Authorization asks what you may do.
- **Session vs JWT:** A session keeps the state on the server. A JWT carries the state in the token.
- **XSS vs CSRF:** XSS runs hostile code inside your site. CSRF tricks the browser into sending a request from another site.
- **Hashing vs encryption:** Hashing cannot be reversed. Encryption can be, with the key.
- **Encoding vs encryption:** Base64 only changes the format. It hides nothing.

## Prerequisites

- [Scaling from Zero to Millions of Users](../system-design-foundations/scaling-zero-to-millions.md)
- [Hypertext Transfer Protocol (HTTP)](../../cn/application-layer/http.md)
- [Network Security Basics](../../cn/network-security/security-basics.md)
