import './globals.css';
import ClientLayout from '@/components/ClientLayout';

export const metadata = {
  title: 'oDo.Hot — Central de Modelos',
  description: 'Gestao centralizada do funil de modelos da Dodo Company',
};

export default function RootLayout({ children }) {
  // Nota: Tratamento de rotas sem layout (ex: /login) pode ser feito via 
  // Route Groups futuramente (ex: (auth)/login). Por hora, o ClientLayout 
  // embrulha toda a aplicacao conforme o setup simplificado.
  
  return (
    <html lang="pt-BR">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="bg-dark-base text-white antialiased min-h-screen font-sans">
        <ClientLayout>
          {children}
        </ClientLayout>
      </body>
    </html>
  );
}
