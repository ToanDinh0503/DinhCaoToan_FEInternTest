async function solveArrayQueries() {
  try {
    //Lấy dữ liệu từ API
    const inputResponse = await fetch(
      "https://share.shub.edu.vn/api/intern-test/input"
    );
    const inputData = await inputResponse.json();
    console.log("inputData", inputData);
    console.log("Số phần tử trong mảng:", inputData.data.length);
    console.log("Số lượng truy vấn:", inputData.query.length);

    const { token, data, query } = inputData;
    const n = data.length;

    console.log("Đang tính toán Prefix Sum...");

    // Prefix sum cho Type 1: tổng thông thường
    const prefixSum1 = new Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) {
      prefixSum1[i + 1] = prefixSum1[i] + data[i];
    }

    // Prefix sum cho Type 2: tổng xen kẽ (+, -, +, -, ...)
    const prefixSum2 = new Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) {
      // Nếu index chẵn thì cộng, lẻ thì trừ
      const sign = i % 2 === 0 ? 1 : -1;
      prefixSum2[i + 1] = prefixSum2[i] + sign * data[i];
    }

    console.log("Tính prefix sum hoàn thành");

    //Xử lý các truy vấn
    console.log("Đang xử lý các truy vấn");
    const results = [];

    for (let i = 0; i < query.length; i++) {
      const { type, range } = query[i];
      const [l, r] = range;

      let result;

      if (type === "1") {
        // Type 1: Tổng thông thường từ l đến r
        result = prefixSum1[r + 1] - prefixSum1[l];
      } else if (type === "2") {
        // Type 2: Tổng xen kẽ từ l đến r
        let sum2_r = prefixSum2[r + 1];
        let sum2_l = prefixSum2[l];

        // Điều chỉnh dấu nếu l là số lẻ
        if (l % 2 === 1) {
          // Nếu l lẻ, ta cần đảo dấu phần từ l trở đi
          sum2_r = -sum2_r;
          sum2_l = -sum2_l;
        }

        result = sum2_r - sum2_l;
      }

      results.push(result);
    }

    //Gửi kết quả lên API
    const outputResponse = await fetch(
      "https://share.shub.edu.vn/api/intern-test/output",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(results),
      }
    );

    if (outputResponse.ok) {
      console.log("Kết quả đã được gửi thành công!");
      const responseData = await outputResponse.text();
      console.log("Server response:", responseData);
      return results;
    } else {
      throw new Error(`HTTP error! status: ${outputResponse.status}`);
    }
  } catch (error) {
    console.error("Lỗi:", error);
    throw error;
  }
}

// Chạy thuật toán chính
solveArrayQueries();
