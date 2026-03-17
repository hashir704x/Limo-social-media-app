export default function AuthErrorPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <h1 className="text-2xl font-bold text-red-600">Connection Issue</h1>
      <p className="mt-2 text-gray-600">
        We're having trouble reaching our authentication service. It's not you,
        it's us!
      </p>

      <p className="mt-4 text-sm text-gray-400">
      Try reloading the page, if the issue persists, please check back in a few minutes.
      </p>
    </div>
  );
}
