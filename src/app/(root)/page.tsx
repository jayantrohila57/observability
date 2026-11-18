import PageHeader from "@/components/layout/page-header";
import TodoCreate from "@/modules/todo/todo-create";
import { TodoForm } from "@/modules/todo/todo-create-form";
import TodoList from "@/modules/todo/todo-list";

export default function Home() {
  return (
    <PageHeader
      title="Todos"
      description="Manage your todos"
      action={
        <TodoCreate>
          <TodoForm />
        </TodoCreate>
      }
    >
      <TodoList />
    </PageHeader>
  );
}
