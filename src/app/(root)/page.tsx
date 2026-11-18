import PageHeader from "@/components/layout/page-header";
import TodoCreate from "@/components/todo/todo-create";
import { TodoForm } from "@/components/todo/todo-create-form";
 import TodoList from "@/components/todo/todo-list";

export default function Home() {
  return (
    <PageHeader
      title="Todos"
      description="Manage your todos"
      action={
        <TodoCreate>
          <TodoForm  />
        </TodoCreate>
      }
    >
      <TodoList />
    </PageHeader>
  );
}
