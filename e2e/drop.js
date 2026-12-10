export async function drop(page, files, on = "colophon-sessions") {
  const transfer = await page.evaluateHandle(function (dropped) {
    const carried = new DataTransfer()

    for (const { name, bytes } of dropped) {
      const contents = new Uint8Array(bytes),
        file = new File([contents], name)

      carried.items.add(file)
    }

    return carried
  }, files)

  await page.locator(on).dispatchEvent("drop", { dataTransfer: transfer })
}
