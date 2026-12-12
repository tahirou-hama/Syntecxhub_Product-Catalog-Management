import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

const Unauthorized = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="max-w-md text-center">
        <ShieldAlert className="mx-auto h-16 w-16 text-rose-500" />

        <h1 className="mt-6 text-3xl font-bold text-slate-900">
          Access denied
        </h1>

        <p className="mt-3 text-slate-600">
          You do not have permission to access this page.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white transition hover:bg-indigo-700"
        >
          Return to home
        </Link>
      </div>
    </main>
  );
};

export default Unauthorized;
