@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    scroll-behavior: smooth;
  }
  body {
    @apply bg-gray-50 text-gray-900 antialiased;
    font-family: 'Inter', system-ui, sans-serif;
  }
}

@layer components {
  .btn-primary {
    @apply inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-medium rounded-lg text-white bg-legal-600 hover:bg-legal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-legal-500 transition-all duration-200;
  }
  .btn-secondary {
    @apply inline-flex items-center justify-center px-4 py-2.5 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-legal-500 transition-all duration-200;
  }
  .card {
    @apply bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200;
  }
  .input-field {
    @apply block w-full rounded-lg border-gray-300 shadow-sm focus:border-legal-500 focus:ring-legal-500 sm:text-sm;
  }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Markdown styles */
.markdown-content h1, .markdown-content h2, .markdown-content h3 {
  @apply font-semibold text-gray-900 mt-4 mb-2;
}
.markdown-content h1 { @apply text-xl; }
.markdown-content h2 { @apply text-lg; }
.markdown-content h3 { @apply text-base; }
.markdown-content p { @apply mb-3 text-gray-700 leading-relaxed; }
.markdown-content ul { @apply list-disc pl-5 mb-3 text-gray-700; }
.markdown-content ol { @apply list-decimal pl-5 mb-3 text-gray-700; }
.markdown-content strong { @apply font-semibold text-gray-900; }
.markdown-content code { @apply bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono text-legal-700; }
.markdown-content blockquote { @apply border-l-4 border-legal-300 pl-4 italic text-gray-600 my-3; }
