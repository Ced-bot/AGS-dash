import React from "react";
import { Card, Col, DatePicker, Form, Input, InputNumber, Row, Select, Typography } from "antd";

const { Title } = Typography;

function renderField(field, value, onChange) {
  if (field.type === "select") {
    return <Select value={value} onChange={(next) => onChange(field.key, next)} options={field.options || []} />;
  }

  if (field.type === "multiselect") {
    return <Select mode="multiple" value={value} onChange={(next) => onChange(field.key, next)} options={field.options || []} />;
  }

  if (field.type === "number") {
    return <InputNumber min={field.min} value={value} onChange={(next) => onChange(field.key, next)} style={{ width: "100%" }} />;
  }

  if (field.type === "date") {
    return <DatePicker style={{ width: "100%" }} value={value || null} onChange={(next) => onChange(field.key, next)} />;
  }

  return <Input value={value} onChange={(event) => onChange(field.key, event.target.value)} />;
}

export default function ApiParamsCard({ title, fields, values, onChange, extraHeaderContent }) {
  return (
    <Card
      style={{
        width: "100%",
        borderRadius: 12,
        background: "#eef2f7",
        border: "none",
        boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
      }}
    >
      <Title
        level={4}
        style={{
          color: "#0ea5e9",
          marginBottom: 18,
          textAlign: "center",
        }}
      >
        {title}
      </Title>

      {extraHeaderContent}

      <Form layout="vertical">
        <Row gutter={16}>
          {fields.map((field) => (
            <Col span={field.span || 12} key={field.key}>
              <Form.Item label={field.label}>{renderField(field, values[field.key], onChange)}</Form.Item>
            </Col>
          ))}
        </Row>
      </Form>
    </Card>
  );
}
