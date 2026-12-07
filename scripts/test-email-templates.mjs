import assert from "node:assert/strict";
import test from "node:test";
import { applyTemplateVars } from "../lib/email-templates.ts";

test("substitutes known variables and blanks unknown variables", () => {
  assert.equal(
    applyTemplateVars("Hi {{ name }} — {{missing}}", { name: "Nadia" }),
    "Hi Nadia — "
  );
});

test("escapes substituted HTML values", () => {
  assert.equal(
    applyTemplateVars("<p>{{name}}</p>", {
      name: `<img src=x onerror="alert(1)"> & 'quoted'`,
    }),
    "<p>&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &#39;quoted&#39;</p>"
  );
});
