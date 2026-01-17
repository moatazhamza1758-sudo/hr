
export const printElement = (elementId: string, title: string) => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id ${elementId} not found`);
    return;
  }

  // إنشاء نافذة جديدة للطباعة
  const printWindow = window.open('', '_blank', 'width=1000,height=800');
  if (!printWindow) {
    alert('الرجاء السماح بالنوافذ المنبثقة لكي تتمكن من الطباعة');
    return;
  }

  // استخراج المحتوى وتجهيز كود الـ HTML
  const content = element.innerHTML;
  
  printWindow.document.write(`
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <script src="https://cdn.tailwindcss.com"></script>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet">
      <style>
        body { font-family: 'Cairo', sans-serif; padding: 40px; background: white; }
        .no-print { display: none !important; }
        table { width: 100% !important; border-collapse: collapse !important; margin-top: 20px; }
        th, td { border: 1px solid #e2e8f0 !important; padding: 12px !important; text-align: center !important; }
        th { background-color: #f8fafc !important; color: #1e293b !important; font-weight: bold; }
        @media print {
          @page { margin: 1.5cm; }
          body { padding: 0; }
          .page-break { page-break-after: always; }
        }
      </style>
    </head>
    <body>
      <div class="mb-8 text-center border-b-2 border-slate-900 pb-4">
        <h1 class="text-2xl font-bold">${title}</h1>
        <p class="text-sm text-slate-500">تم الاستخراج بتاريخ: ${new Date().toLocaleDateString('ar-AE')}</p>
      </div>
      <div class="print-content">
        ${content}
      </div>
      <script>
        // الانتظار حتى تحميل Tailwind والتنسيقات
        window.onload = () => {
          setTimeout(() => {
            window.print();
            window.close();
          }, 500);
        };
      </script>
    </body>
    </html>
  `);

  printWindow.document.close();
};
