import { Select, Card, Typography, ConfigProvider } from "antd";
import { FolderOutlined, EnvironmentOutlined } from "@ant-design/icons";

const { Text } = Typography;

interface EventFiltersProps {
  filters: { category?: string; location?: string };
  categories: string[];
  locations: string[];
  handleFilterChange: (key: string, value: string) => void;
}

const EventFilters = ({
  filters,
  categories,
  locations,
  handleFilterChange,
}: EventFiltersProps) => {
  return (
    <ConfigProvider
      theme={{
        token: {
          controlHeight: 40, // Reduced from 56 for a sleeker look
          borderRadius: 8, // Slightly sharper corners for a professional feel
          fontSize: 14, // Standard readable font size
          colorBgContainer: "#ffffff",
        },
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "800px",
          margin: "0 auto",
          padding: "12px",
        }}
      >
        <Card
          bordered={false}
          // Reduced padding and more subtle shadow
          bodyStyle={{ padding: "16px 24px" }}
          style={{
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            background: "#ffffff",
            borderRadius: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "16px",
              alignItems: "flex-end", // Aligns labels and inputs perfectly
              width: "100%",
            }}
          >
            {/* Category Filter */}
            <div style={{ flex: "1 1 200px" }}>
              <Text
                strong
                style={{
                  fontSize: "13px",
                  display: "block",
                  marginBottom: "6px",
                  color: "#555",
                }}
              >
                Category
              </Text>
              <Select
                placeholder="Select Category"
                suffixIcon={<FolderOutlined />}
                value={filters.category || undefined}
                onChange={(value) => handleFilterChange("category", value)}
                style={{ width: "100%" }}
                allowClear
              >
                <Select.Option value="">All Categories</Select.Option>
                {categories.map((cat: string) => (
                  <Select.Option key={cat} value={cat}>
                    {cat}
                  </Select.Option>
                ))}
              </Select>
            </div>

            {/* Location Filter */}
            <div style={{ flex: "1 1 200px" }}>
              <Text
                strong
                style={{
                  fontSize: "13px",
                  display: "block",
                  marginBottom: "6px",
                  color: "#555",
                }}
              >
                Location
              </Text>
              <Select
                placeholder="Select Location"
                suffixIcon={<EnvironmentOutlined />}
                value={filters.location || undefined}
                onChange={(value) => handleFilterChange("location", value)}
                style={{ width: "100%" }}
                allowClear
              >
                <Select.Option value="">All Locations</Select.Option>
                {locations.map((loc: string) => (
                  <Select.Option key={loc} value={loc}>
                    {loc}
                  </Select.Option>
                ))}
              </Select>
            </div>
          </div>
        </Card>
      </div>
    </ConfigProvider>
  );
};

export default EventFilters;
