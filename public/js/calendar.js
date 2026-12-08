const calendar = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");
const selectedDate = document.getElementById("selectedDate");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

let currentDate = new Date();
let selected = null;

let examDates = [];

// Function to render the calendar for the current month
function renderCalendar() {
    calendar.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    monthYear.textContent = new Date(year, month).toLocaleDateString(
        "en-US",
        {
            month: "long",
            year: "numeric"
        }
    );

    // Empty days before the first day
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "h-10";
        calendar.appendChild(empty);
    }

    // Calendar days
    for (let day = 1; day <= daysInMonth; day++) {
        const button = document.createElement("button");

        const date = new Date(year, month, day);

        const isToday =
            date.toDateString() === new Date().toDateString();

        const isSelected =
            selected &&
            date.toDateString() === selected.toDateString();

        button.textContent = day;

        const formattedDate = date.toISOString().split("T")[0];

        button.className = `
    h-10 w-10 mx-auto rounded-full
    flex items-center justify-center
    text-sm font-medium
    transition-all duration-200
    hover:scale-105

    ${examDates.includes(formattedDate)
                ? "bg-red-50 border-2 border-red-300 text-red-600 hover:bg-red-100"
                : "border-2 border-transparent text-gray-700 hover:bg-blue-50 hover:text-blue-600"
            }

    ${isToday
                ? "ring-2 ring-blue-500 ring-offset-2"
                : ""
            }

    ${isSelected
                ? examDates.includes(formattedDate)
                    ? "bg-red-500 border-red-500 text-white hover:bg-red-600 hover:text-white"
                    : "bg-blue-600 border-blue-600 text-white hover:bg-blue-700 hover:text-white"
                : ""
            }
`;

        button.setAttribute("id", formattedDate);

        button.addEventListener("click", () => {
            selected = date;

            renderCalendar();
        });

        calendar.appendChild(button);
    }
}

// Event listeners for navigating between months
prevBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

// Event listener for navigating to the next month
nextBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

renderCalendar();

// Function to fetch all exams for the current user
function allExams() {
    $.ajax({
        url: '/api/exams/',
        method: 'GET',

        success: function (response) {
            if (response.success == false) {
                showErrorModal(response.error || 'An unexpected error occurred while fetching exams for the current user.');
                return;
            }

            examsList = $('#upcomingExams');
            examsList.empty();

            response.exams.forEach(exam => {
                const examElement = $(`
                    <div class="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg">

                        <div class="flex items-center justify-between gap-4">

                            <div class="flex min-w-0 items-center gap-3">

                                <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100">
                                    <i class="bi bi-calendar-event text-xl text-[${exam.color}]"></i>
                                </div>

                                <div class="min-w-0">
                                    <h2 class="truncate text-sm font-semibold text-slate-800">
                                        ${exam.title}
                                    </h2>
                                    <p class="mt-1 text-xs text-slate-400">
                                        Scheduled examination
                                    </p>
                                </div>

                            </div>

                            <div class="shrink-0 rounded-lg bg-slate-50 px-3 py-2 text-right">
                                <p class="text-xs font-medium text-slate-400">EXAM DATE</p>
                                <p class="mt-0.5 text-sm font-semibold text-[${exam.color}]">
                                    ${new Date(exam.date).toLocaleDateString(undefined, {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric'
                                    })}
                                </p>
                            </div>

                        </div>

                    </div>
                `);

                examsList.append(examElement);

            })

            examDates = response.exams.map(exam => exam.date.slice(0, 10));
            renderCalendar();
        }
    });
}
$(document).ready(function () {
    allExams();
})