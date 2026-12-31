import assert from "node:assert/strict"
import test from "node:test"
import { CATALOG_CATEGORIES, DOCS_CATALOG } from "../lib/docs-catalog"
import { createResourceSearch, resourceDomain } from "../lib/resource-search"

const search = createResourceSearch(DOCS_CATALOG)

test("catalog entries have unique URLs and known categories", () => {
    assert.equal(new Set(DOCS_CATALOG.map(d => d.url)).size, DOCS_CATALOG.length)
    for (const entry of DOCS_CATALOG) {
        assert.ok(resourceDomain(entry.url), entry.name)
        assert.ok(CATALOG_CATEGORIES.includes(entry.category), entry.name)
    }
})

test("search tolerates typos and preserves short programming language names", () => {
    assert.deepEqual(search("  BINRY SERCH ").map(d => d.name), ["Binary Search", "Binary Search Tree"])
    assert.equal(search("c++")[0].name, "C++")
    assert.equal(search("react")[0].name, "React")
    assert.ok(!search("react").some(d => d.name === "Jupyter"))
    assert.deepEqual(search("   "), DOCS_CATALOG)
    assert.deepEqual(search("abcdef7890123"), [])
})

test("domains are searchable, including saved bookmarks with nullable fields", () => {
    const saved = { id: "test", name: "Guide", category: null, description: null, url: "https://www.example.org/path" }
    assert.deepEqual(createResourceSearch([saved])("example.org"), [saved])
    assert.equal(resourceDomain(saved.url), "example.org")
    assert.ok(search("geeksforgeeks.org").some(d => d.name === "Binary Tree"))
})

test("invalid and non-web links cannot be opened as resources", () => {
    for (const url of ["", "/relative", "file:///tmp/demo", "javascript:alert(0)", "data:text/plain,foo"]) {
        assert.equal(resourceDomain(url), "")
    }
})
