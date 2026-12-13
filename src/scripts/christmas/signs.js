// Dress the existing signs and templates before the first door can open.
import { december, links } from "../../content/site.js";

export function christmasSigns() {
  document.documentElement.dataset.season = "christmas";
  const template = id => document.getElementById("t-" + id).content;
  const mail = document.querySelector('[data-spot="mail"]');
  mail.dataset.name = december.mailbox;
  mail.setAttribute("aria-label", `${december.mailbox}: ${mail.dataset.blurb}`);
  const card = template("contact");
  card.querySelector("h2").textContent = december.title;
  card.querySelector("p").textContent = december.contact;
  const write = document.createElement("a");
  write.href = `mailto:${links.email}?subject=${encodeURIComponent(december.subject)}&body=${encodeURIComponent(december.letter)}`;
  write.textContent = december.write;
  card.append(write);
  for (const id of ["work", "writing"]) template(id).querySelector("canvas").setAttribute("aria-label", december[id]);
}
