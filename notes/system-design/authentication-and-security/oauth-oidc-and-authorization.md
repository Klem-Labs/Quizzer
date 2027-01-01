---
title: OAuth, OIDC and Authorization
subject: system-design
topic: authentication-and-security
source: "Designing Data-Intensive Applications (Kleppmann)"
source_pages: [150]
printed_pages: ["128"]
status: in_review
---

# OAuth, OIDC and Authorization

> **Interview focus:** What actually happens in "Log in with Google"? Know the authorization code flow, the difference between OAuth and OIDC, and RBAC versus ABAC.

You lend your car to a parking attendant. You do not hand over your house keys too. You give a **valet key**: it drives the car but does not open the glove box. **OAuth** is the valet key for your data.

The source only mentions OAuth as a way to share data between organizations. The rest is **[Added]**.

## The problem OAuth solves

A printing site wants your Google Photos. The old way was to give it your Google password. It could then read your mail, and the only way to stop it was to change the password. With OAuth you log in **at Google**, agree to "view photos", and the site gets a **token** that is limited and can be cancelled.

| Role | In the example |
| --- | --- |
| Resource owner | You |
| Client | The printing site |
| Authorization server | Google's login |
| Resource server | The Google Photos API |

A **scope** such as `photos.read` says what the token allows.

## The authorization code flow

![The browser carries a short-lived code, and the app exchanges it for tokens directly with the auth server](./assets/oauth-code-flow.svg)

**Why a code and not the token straight away?** The redirect passes through the browser, where addresses end up in history and logs. A stolen code is nearly useless: it lives about a minute, works once, and needs a secret to redeem.

**PKCE** is that secret for apps that cannot hide one. The app invents a random **verifier** and sends only its **hash** in step 2. In step 6 it shows the verifier. Someone who stole the code does not have it. Today PKCE is recommended for **every** client.

The **state** parameter is a random value that must come back unchanged. It stops an attacker from injecting their own login.

| Flow | Use |
| --- | --- |
| **Authorization code + PKCE** | Web, mobile and single-page apps |
| **Client credentials** | One service to another, with no user |
| **Device code** | TVs: "enter this code on your phone" |
| Implicit, Password | Old. Do not use |

## OIDC: who is the user?

OAuth was made for **access**, not for login. An access token says "the holder may read photos". It does not reliably say who you are.

**OpenID Connect (OIDC)** is a thin layer on top. You ask for the `openid` scope, and you also get an **ID token**, a JWT about the user.

| | Access token | ID token |
| --- | --- | --- |
| For | The API | **Your app** |
| Says | What is allowed | Who logged in, when, and for which app |
| Send to an API? | Yes | No |

When you check an ID token, verify the signature, the issuer (`iss`), the audience (`aud` is **your** app), and the expiry. In the database, link the account by `sub`, not by email, because emails change.

**SSO** (single sign-on) means logging in once for many apps. Companies use OIDC or the older, XML-based **SAML**.

## Authorization models

| | RBAC | ABAC | ReBAC |
| --- | --- | --- | --- |
| Decides by | **Role** | **Attributes** of user, item and situation | **Relationship** between them |
| Example | Editors can publish | Doctors may read files of their own ward, during a shift | You can view a file because you can view its folder |
| Good | Simple, easy to audit | Fine detail | Sharing, as in Google Drive |
| Bad | Too many roles over time | Hard to answer "who can see this?" | Needs a special service |

Start with **RBAC plus an ownership check**. Most real holes are a missing ownership check:

```sql
-- Wrong: any logged-in user can read any invoice by changing the number
SELECT * FROM invoices WHERE id = 1042;

-- Right
SELECT * FROM invoices WHERE id = 1042 AND account_id = :current_account;
```

This bug is called **broken object level authorization** (or IDOR), and it is first on the OWASP API risk list.

**Where to check?** The gateway can check that the token is valid. Only the **service that owns the data** can check whether this user may see this item. Deny by default, and give the **least privilege** needed.

## Between machines

| Method | How | Note |
| --- | --- | --- |
| **API key** | A long random string | Identifies a project, not a person. Store it hashed, make it replaceable |
| **Client credentials** | The service gets a short-lived token | Expires by itself |
| **mTLS** | **Both** sides show certificates | Strong identity, often set up by a service mesh |
| **Signed webhooks** | HMAC over the body and a timestamp | The receiver checks the sender, and old messages are refused |

Trusting everything "inside the network" is no longer considered safe. **Zero trust** means every call is authenticated, including internal ones.

Keep secrets in a secrets manager, never in Git. Rotate them.

## Key facts

- OAuth 2.0 grants limited access to data without sharing a password.
- OIDC adds identity on top of OAuth through the ID token.
- The authorization code flow with PKCE is the standard for user-facing apps.
- Client credentials is the flow for service-to-service calls.
- RBAC decides by role, ABAC by attributes and ReBAC by relationships.
- Always check ownership of the specific object, not only that the user is logged in.
- In mTLS both the client and the server present certificates.

## Commonly confused

- **OAuth vs OIDC:** OAuth is about permission to access data. OIDC is about proving who the user is.
- **Access token vs ID token:** An access token goes to the API. An ID token is read by your app.
- **API key vs OAuth token:** An API key is long-lived and identifies an application. An OAuth token is short-lived and has scopes.
- **TLS vs mTLS:** In TLS only the server proves its identity. In mTLS the client does too.
- **Scope vs role:** A scope limits what an app may do for a user. A role describes what the user may do.

## Prerequisites

- [Authentication and Sessions](./authentication-and-sessions.md)
- [Digital Signatures and Certificates](../../cn/network-security/digital-signatures-and-certificates.md)
- [REST API Design](../apis-and-communication/rest-api-design.md)
