import MainLayout from "../../layouts/MainLayout";

const PaymentSuccess = () => {
  return (
    <MainLayout>

      <div className="bg-green-100 border border-green-500 rounded-lg p-6">

        <h2 className="text-2xl font-bold text-green-700">
          Payment Successful
        </h2>

      </div>

    </MainLayout>
  );
};

export default PaymentSuccess;