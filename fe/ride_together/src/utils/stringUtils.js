export function getLastWord(stringRequest) {
    return stringRequest?.substring(stringRequest.lastIndexOf(" ") + 1)
}