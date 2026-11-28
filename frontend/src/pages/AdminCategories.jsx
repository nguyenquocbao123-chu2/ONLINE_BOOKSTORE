
import AdminCatalog from "../components/AdminCatalog";

const fields = [
    {
        name: "name",
        label: "Tên thể loại",
        required: true,
        maxLength: 150
    },
    {
        name: "slug",
        label: "Slug (VD: cong-nghe-thong-tin)",
        required: true,
        maxLength: 180
    },
    {
        name: "description",
        label: "Mô tả",
        type: "textarea"
    }
];

const initialForm = {
    name: "",
    slug: "",
    description: ""
};

function AdminCategories() {

    return (
        <AdminCatalog
            title="Quản lý thể loại"
            endpoint="categories/"
            fields={fields}
            initialForm={initialForm}
        />
    );
}

export default AdminCategories;
