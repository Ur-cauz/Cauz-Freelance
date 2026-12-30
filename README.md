# cauzlab.in

My website, at **[cauzlab.in](https://www.cauzlab.in)**: what I've built, how to reach me, and a [live look at my home server](https://www.cauzlab.in/lab).

It's a Next.js site. To run it:

```bash
npm install
npm run dev
```

All the text and projects are in [`content`](content/README.md) as plain JSON. If I get something wrong there the build fails, and the site just stays as it was.

The contact form sends messages to a Discord channel and needs a [webhook address](docs/contact-form.md) for that. Without one it shows my email address instead.
