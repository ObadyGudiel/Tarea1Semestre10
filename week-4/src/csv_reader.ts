import fs from 'fs'

interface CsvReaderResult {
    error: boolean
    message: string
    data?: {
        headers: string[]
        rows: string[][]
    }
}

function parseCsv(content: string): string[][] {
    const records: string[][] = []
    let row: string[] = []
    let field = ''
    let isInsideQuotes = false
    let hasRecordContent = false

    for (let index = 0; index < content.length; index++) {
        const character = content[index]

        if (character === '"') {
            hasRecordContent = true

            if (isInsideQuotes && content[index + 1] === '"') {
                field += '"'
                index++
            } else {
                isInsideQuotes = !isInsideQuotes
            }
        } else if (character === ',' && !isInsideQuotes) {
            row.push(field)
            field = ''
            hasRecordContent = true
        } else if ((character === '\n' || character === '\r') && !isInsideQuotes) {
            row.push(field)

            if (hasRecordContent) {
                records.push(row)
            }

            row = []
            field = ''
            hasRecordContent = false

            if (character === '\r' && content[index + 1] === '\n') {
                index++
            }
        } else {
            field += character
            hasRecordContent = true
        }
    }

    if (hasRecordContent) {
        row.push(field)
        records.push(row)
    }

    return records
}

function read(path: string): CsvReaderResult {
    // 1. Validate the path
    if (!path ||!fs.existsSync(path)) {
        return {
            error: true,
            message: `File ${path} not found`
        }
    }

    // 2. Validate the file type
    if (path.split('.').pop() !== 'csv') {
        return {
            error: true,
            message: `File ${path} is not a CSV file`
        }
    }

    // 3. Read the file
    const fileContent = fs.readFileSync(path, 'utf8')
    const records = parseCsv(fileContent)

    const headers = (records[0] ?? []).filter(header => header.trim() !== '')
    const rows = records.slice(1)

    return {
        error: false,
        message: `File ${path} read successfully`,
        data: { headers, rows }
    }
}

export default { read }
