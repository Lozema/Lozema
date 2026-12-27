export const usage = {
  ResourceLoad: {
    when: ['حين يهم من يعمل على كل مهمة، وهل يكفي وقته لها كلها.', 'When it matters who works on each task, and whether there is time for all of it.'],
    not: ['لمواعيد بساعاتها استخدم `Scheduler`، ولمقارنة أرقام بلا أيام `Heatmap`.', 'For events with their hours use `Scheduler`, for comparing numbers without days `Heatmap`.'],
    keys: [['Tab', 'إلى الجدول، ثم إلى زر كل شخص.', 'To the table, then to the button of each person.'], ['Enter Space', 'يُظهر مهام الشخص أو يطويها.', 'Shows the tasks of a person or closes them.'], ['ArrowLeft ArrowRight', 'يحرّك الأيام حين يكون التركيز على الجدول.', 'Scrolls the days while the table has the focus.']],
    reader: ['جدول: صف لكل شخص، وعمود لكل يوم أو أسبوع أو شهر باسمه الكامل. ويُقال مع اسم الشخص في كم يوم عليه أكثر من وقته، وأولها.', 'A table with a row for each person and a column for each day, week or month with its whole name. With the name it is said on how many days there is more work than time, and which is the first.'],
    arabic: ['تمضي الأيام من اليمين إلى اليسار كما في مخطط جانت، ويبقى اسم الشخص في اليمين.', 'In Arabic the days go from right to left as in the Gantt chart, and the names stay at the right.'],
    anatomy: [['name', 'الاسم وساعات عمله، وتحته ما يحتاج إلى انتباه.', 'The name and the hours of work, and below them what needs attention.'], ['cell', 'نسبة العمل إلى الوقت، وامتلاء بقدرها.', 'The share of the time that is taken, filled as high.'], ['over', 'إطار ونسبة فوق 100%. وفي الأسبوع والشهر علامة إن زاد يوم واحد.', 'A frame and more than 100%. In a week or a month a mark as soon as one day has too much.']],
    responsive: ['في المكان الضيق يبقى لكل شخص اسمه وساعاته وما يحتاج إلى انتباه، بلا أعمدة الأيام.', 'In a narrow place each person keeps the name, the hours and what needs attention, without the columns of days.'],
    performance: ['يُحسب كل شيء من المهام في المتصفح. مناسب لنحو 50 شخصًا في بضعة أشهر.', 'Everything is worked out from the tasks in the browser. Made for about 50 people over some months.'],
    right: [['أعط المخططين المهام نفسها و`scale` نفسه، فتتحرك الأيام معًا ويتغير الحمل مع نقل المهمة.', 'Give both charts the same tasks and the same `scale`. The days then scroll together, and the load changes as a task is moved.'], ['ضع عطلة الأسبوع أيضًا في `daysOff` الخاص بالشخص، لأنه يحل محل أيام الخطة.', 'Put the weekend into the `daysOff` of a person too, because they take the place of those of the plan.'], ['استخدم `loadOf` لتحسب بها قبل الحفظ من سيزيد عمله.', 'Use `loadOf` to work out before saving who would have too much.']],
    wrong: [['لا تجعل منه تقييمًا للأشخاص. هو يقول هل يتسع الوقت للخطة، لا كيف يعمل أحد.', 'Do not make it a rating of people. It says whether the plan fits the time, not how well anybody works.']],
    limits: [['العمل موزّع بالتساوي على أيام المهمة.', 'The work is spread evenly over the days of a task.'], ['لا ينقل مهمة ولا يقترح بديلًا لصاحبها.', 'It moves no task and proposes nobody else for it.']],
    near: 'GanttChart Scheduler Heatmap',
  },
};
