import type { Item } from "@/types"

export function exportToCSV(items: Item[], filename: string) {
  // Create CSV header
  const headers = [
    "Name",
    "Sector",
    "Category",
    "Quantity",
    "Batch Number",
    "Location",
    "Storage Type",
    "Supplier",
    "Expiry Date",
    "Days Until Expiry",
    "Status",
  ]

  // Create CSV rows
  const rows = items.map((item) => {
    const today = new Date()
    const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    const status =
      daysUntilExpiry < 0 ? "Expired" : daysUntilExpiry <= 3 ? "Critical" : daysUntilExpiry <= 7 ? "Warning" : "Good"

    return [
      item.name,
      item.sector,
      item.category,
      item.quantity,
      item.batchNumber,
      item.location,
      item.storageType,
      item.supplier,
      item.expiryDate.toLocaleDateString(),
      daysUntilExpiry,
      status,
    ]
  })

  // Combine headers and rows
  const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

  // Create blob and download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  console.log("[v0] CSV exported:", filename)
}

export function exportToPDF(items: Item[], title: string) {
  const today = new Date()

  // Create HTML for print
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #fb7185; text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #fda4af; color: white; padding: 10px; text-align: left; }
          td { border: 1px solid #fecdd3; padding: 8px; }
          tr:nth-child(even) { background: #fff1f2; }
          .critical { background: #fecaca !important; }
          .warning { background: #fef3c7 !important; }
          .expired { background: #fee2e2 !important; font-weight: bold; }
          .footer { margin-top: 20px; text-align: center; color: #666; }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <p><strong>Generated:</strong> ${today.toLocaleDateString()} ${today.toLocaleTimeString()}</p>
        <p><strong>Total Items:</strong> ${items.length}</p>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Sector</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Batch</th>
              <th>Expiry Date</th>
              <th>Days Left</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map((item) => {
                const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
                const status =
                  daysUntilExpiry < 0
                    ? "Expired"
                    : daysUntilExpiry <= 3
                      ? "Critical"
                      : daysUntilExpiry <= 7
                        ? "Warning"
                        : "Good"
                const rowClass =
                  daysUntilExpiry < 0
                    ? "expired"
                    : daysUntilExpiry <= 3
                      ? "critical"
                      : daysUntilExpiry <= 7
                        ? "warning"
                        : ""

                return `
                  <tr class="${rowClass}">
                    <td>${item.name}</td>
                    <td>${item.sector}</td>
                    <td>${item.category}</td>
                    <td>${item.quantity}</td>
                    <td>${item.batchNumber}</td>
                    <td>${item.expiryDate.toLocaleDateString()}</td>
                    <td>${daysUntilExpiry}</td>
                    <td>${status}</td>
                  </tr>
                `
              })
              .join("")}
          </tbody>
        </table>
        <div class="footer">
          <p>AI-Based Smart Expiry Alert System</p>
        </div>
      </body>
    </html>
  `

  // Open print dialog
  const printWindow = window.open("", "_blank")
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
    }, 250)
  }

  console.log("[v0] PDF export opened for printing")
}

export function exportEmailReport(items: Item[], recipient: string) {
  const criticalItems = items.filter((item) => {
    const daysUntilExpiry = Math.ceil((item.expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 3
  })

  const subject = `Expiry Alert Report - ${criticalItems.length} Critical Items`
  const body = `
Critical Items Report
Generated: ${new Date().toLocaleDateString()}

${criticalItems.length} items require immediate attention:

${criticalItems.map((item, index) => `${index + 1}. ${item.name} - Expires: ${item.expiryDate.toLocaleDateString()}`).join("\n")}

Please review and take necessary action.
  `

  console.log("[v0] Email report prepared:", { recipient, subject, itemCount: criticalItems.length })
  return { recipient, subject, body, items: criticalItems }
}

export { exportEmailReport as generateEmailReport }
