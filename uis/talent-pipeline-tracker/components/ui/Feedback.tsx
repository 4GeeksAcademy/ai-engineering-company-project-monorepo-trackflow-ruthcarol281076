export function Feedback({ type, message }: { type: "success" | "error"; message: string }) {
  return (
    <p
      role={type === "error" ? "alert" : "status"}
      className={`text-sm font-semibold ${type === "error" ? "text-coral" : "text-teal-dark"}`}
    >
      {message}
    </p>
  );
}
