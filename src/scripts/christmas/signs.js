// Dress the existing signs and templates before the first door can open.
import { december, links } from "../../content/site.js";

export function christmasSigns() {
  document.documentElement.dataset.season = "christmas";
  const template = id => document.getElementById("t-" + id).content;
  for (const [id, name] of [["cart", december.cart], ["mail", december.mailbox]]) {
    const place = document.querySelector(`[data-spot="${id}"]`);
    place.dataset.name = name;
    place.setAttribute("aria-label", `${name}: ${place.dataset.blurb}`);
  }
  template("directory").querySelector('[data-open="about"]').textContent = december.cart;
  template("about").querySelector("h2").textContent = december.cart;
  template("about").querySelector("h3").textContent = december.menu;
  const card = template("contact");
  card.querySelector("h2").textContent = december.title;
  card.querySelector("p").textContent = december.contact;
  const write = card.querySelector(".write");
  write.href = `mailto:${links.email}?subject=${encodeURIComponent(december.subject)}&body=${encodeURIComponent(december.letter)}`;
  write.querySelector("span").textContent = december.write;
  card.querySelector("canvas").setAttribute("aria-label", december.postbox);
  for (const id of ["work", "writing", "photos", "about", "mall"]) template(id).querySelector("canvas").setAttribute("aria-label", december[id]);
}
