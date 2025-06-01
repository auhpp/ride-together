export function formatDate(dateRequest) {
    var date = new Date(dateRequest);
    return new Intl.DateTimeFormat("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
}