import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from "../../ui-element/Card";

export default function Dashboard2() {
    return (
        <>
            <PageHeader
                title="Dashboard 2"
                breadcrumbs={[
                    { label: <i className="pli-home" aria-label="Home"></i>, url: '/' },
                    { label: 'Dashboard', active: true }
                ]}
            />

            <Card>
                <div className="card-body">
                    <h2>hello 22222</h2>
                </div>
            </Card>
        </>
    );
}