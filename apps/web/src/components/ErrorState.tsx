export function ErrorState({ message }: { message: string }) {
  return (
    <p className="text-[13px] text-danger" role="alert">
      {message}
    </p>
  );
}
