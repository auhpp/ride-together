export function formatDate(dateRequest) {
    var date = new Date(dateRequest);
    return new Intl.DateTimeFormat("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
}

export function formatDateTime(dateRequest) {
    var date = new Date(dateRequest);
    return new Intl.DateTimeFormat("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Ho_Chi_Minh"
    }).format(date);
}

export function formatDay(dateRequest) {
    const date = new Date(dateRequest);
    const weekdays = [
        "Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư",
        "Thứ năm", "Thứ sáu", "Thứ bảy"
    ];
    const weekday = weekdays[date.getDay()];
    const dateStr = new Intl.DateTimeFormat("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(date);
    return `${weekday}, ${dateStr}`;
}

export function formatTime(dateRequest) {
    var date = new Date(dateRequest);
    return new Intl.DateTimeFormat("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Ho_Chi_Minh"
    }).format(date);
}