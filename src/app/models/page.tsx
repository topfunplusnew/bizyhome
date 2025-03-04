// /src/app/models/page.tsx
export default async function ModelsPage() {
  // 调用本地 API 路由
  const response = await fetch('http://localhost:3000/api/v1/community/model_types');
  console.log(response);
  // const { data, base_model_types } = await response.json();

  return (
    <div>
      <h1>Model Types</h1>
      qq
    </div>
  );
}
