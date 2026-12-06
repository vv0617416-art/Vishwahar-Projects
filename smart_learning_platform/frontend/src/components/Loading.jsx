const Loading = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>

        <p className="mt-4 text-sm font-medium text-secondary">
          Loading Smart Learning Platform...
        </p>
      </div>
    </div>
  );
};

export default Loading;