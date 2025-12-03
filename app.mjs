import puppeteer from "puppeteer"

const browser = await puppeteer.launch({
  headless: true,
})
const page = await browser.newPage()

// Quotes sahifasiga o'tamiz
await page.goto("https://quotes.toscrape.com/js/", {
  waitUntil: "networkidle0",
})

const allQuotes = []
let hasNext = true

while (hasNext) {
  await page.waitForSelector(".quote")

  const pageQuotes = await page.$$eval(".quote", (quoteNodes) =>
    quoteNodes.map((node) => ({
      title: node.querySelector(".text")?.innerText.trim() ?? "",
      author: node.querySelector(".author")?.innerText.trim() ?? "",
      tags: Array.from(node.querySelectorAll(".tags .tag"), (tag) =>
        tag.innerText.trim()
      ),
    }))
  )

  allQuotes.push(...pageQuotes)

  const nextButton = await page.$("li.next > a")
  if (!nextButton) {
    hasNext = false
    break
  }

  await Promise.all([
    nextButton.click(),
    page.waitForNavigation({ waitUntil: "networkidle0" }),
  ])
}

console.log(allQuotes)

await browser.close()
