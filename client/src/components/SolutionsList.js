import React, { useState } from 'react';
import { Row, Col, Card, Spinner, Button, Table, Pagination, Form } from 'react-bootstrap';
import axios from 'axios';
import './SolutionsList.css';

const SolutionsList = ({ solutions, loading, onDelete, onEdit }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [showImagesMap, setShowImagesMap] = useState({});
  const itemsPerPage = 20; // 改为每页显示20项

  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这个解法吗？此操作不可恢复。')) {
      try {
        await axios.delete(`/api/solutions/${id}`);
        onDelete(id);
      } catch (error) {
        console.error('删除解法失败:', error);
        alert('删除解法失败，请重试');
      }
    }
  };

  const toggleImages = (id) => {
    setShowImagesMap(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // 格式化L型组件坐标显示，处理000X/000Y的情况
  const formatLPosition = (position) => {
    if (position && position.startsWith('000') && position.length === 4) {
      return position;
    }
    return position;
  };

  if (loading) {
    return (
      <div className="text-center p-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">加载中...</span>
        </Spinner>
        <p className="mt-2">正在加载解法数据...</p>
      </div>
    );
  }

  if (solutions.length === 0) {
    return (
      <div className="text-center p-5">
        <p>暂无解法记录。请添加第一个解法！</p>
      </div>
    );
  }

  // 计算分页
  const totalPages = Math.ceil(solutions.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = solutions.slice(indexOfFirstItem, indexOfLastItem);

  // 生成分页项 - 优化手机端显示
  const generatePaginationItems = () => {
    const items = [];
    const maxVisiblePages = window.innerWidth <= 576 ? 3 : 7; // 手机端显示3页，桌面端显示7页
    
    if (totalPages <= maxVisiblePages) {
      // 如果总页数小于等于最大可见页数，显示所有页
      for (let number = 1; number <= totalPages; number++) {
        items.push(
          <Pagination.Item
            key={number}
            active={number === currentPage}
            onClick={() => setCurrentPage(number)}
          >
            {number}
          </Pagination.Item>
        );
      }
    } else {
      // 复杂分页逻辑
      const halfVisible = Math.floor(maxVisiblePages / 2);
      let startPage = Math.max(1, currentPage - halfVisible);
      let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
      
      if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
      }
      
      // 第一页
      if (startPage > 1) {
        items.push(
          <Pagination.Item key={1} onClick={() => setCurrentPage(1)}>
            1
          </Pagination.Item>
        );
        if (startPage > 2) {
          items.push(<Pagination.Ellipsis key="start-ellipsis" />);
        }
      }
      
      // 中间页
      for (let number = startPage; number <= endPage; number++) {
        items.push(
          <Pagination.Item
            key={number}
            active={number === currentPage}
            onClick={() => setCurrentPage(number)}
          >
            {number}
          </Pagination.Item>
        );
      }
      
      // 最后一页
      if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
          items.push(<Pagination.Ellipsis key="end-ellipsis" />);
        }
        items.push(
          <Pagination.Item key={totalPages} onClick={() => setCurrentPage(totalPages)}>
            {totalPages}
          </Pagination.Item>
        );
      }
    }
    
    return items;
  };

  return (
    <div className="solutions-list">
      {currentItems.map((solution, index) => (
        <Card key={solution.id} className="solution-card mb-3">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <Card.Title className="mb-0">
                <div className="solution-title d-flex align-items-center">
                  <h3 className="mb-0">解法 #{solutions.length - (indexOfFirstItem + index)}</h3>
                  {solution.d_color && (
                    <div className="d-color-indicator ms-3" style={{
                      backgroundColor: {
                        '红': '#ff0000',
                        '橙': '#fa8c16',
                        '黄': '#fadb14',
                        '绿': '#52c41a',
                        '青': '#13c2c2',
                        '蓝': '#1890ff',
                        '紫': '#722ed1'
                      }[solution.d_color],
                      width: '24px',
                      height: '24px',
                      borderRadius: '4px',
                      display: 'inline-block',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      border: '1px solid rgba(0,0,0,0.1)'
                    }} title={`D点颜色：${solution.d_color}`} />
                  )}
                </div>
              </Card.Title>
              <div className="d-flex align-items-center gap-2">
                {(solution.front_image || solution.back_image) && (
                  <Form.Check
                    type="switch"
                    id={`image-switch-${solution.id}`}
                    label="显示图片"
                    checked={showImagesMap[solution.id] || false}
                    onChange={() => toggleImages(solution.id)}
                    className="me-2"
                  />
                )}
                <Button 
                  variant="outline-primary" 
                  size="sm"
                  onClick={() => onEdit(solution)}
                  className="me-2"
                >
                  修改
                </Button>
                <Button 
                  variant="outline-danger" 
                  size="sm"
                  onClick={() => handleDelete(solution.id)}
                >
                  删除
                </Button>
              </div>
            </div>
            
            <Table responsive bordered size="sm" className="coordinates-table">
              <thead>
                <tr>
                  <th>L型拐点</th>
                  <th>T型中点</th>
                  <th>T型突起</th>
                  <th>三爪中点</th>
                  <th>三块拐点</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{formatLPosition(solution.l_position)}</td>
                  <td>{solution.t_position}</td>
                  <td>{solution.t_protrusion_position || '-'}</td>
                  <td>{solution.threeclaw_position}</td>
                  <td>{solution.threeblock_position}</td>
                </tr>
              </tbody>
            </Table>

            {(solution.front_image || solution.back_image) && showImagesMap[solution.id] && (
              <div className="solution-images">
                <Row>
                  {solution.front_image && (
                    <Col xs={6}>
                      <div className="image-container">
                        <p className="image-label">正面图</p>
                        <img 
                          src={solution.front_image} 
                          alt="正面图" 
                          className="solution-image" 
                        />
                      </div>
                    </Col>
                  )}
                  {solution.back_image && (
                    <Col xs={6}>
                      <div className="image-container">
                        <p className="image-label">反面图</p>
                        <img 
                          src={solution.back_image} 
                          alt="反面图" 
                          className="solution-image" 
                        />
                      </div>
                    </Col>
                  )}
                </Row>
              </div>
            )}
            
            <div className="text-muted mt-2 small solution-footer">
              <div className="d-flex flex-wrap justify-content-between align-items-center">
                <div className="solution-date">添加于：{new Date(solution.created_at).toLocaleString('zh-CN')}</div>
                {solution.note && (
                  <div className="note-container ms-auto">
                    <span className="note-label">备注：</span>
                    <span className="note-content">{solution.note}</span>
                  </div>
                )}
              </div>
            </div>
          </Card.Body>
        </Card>
      ))}

      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-4">
          <Pagination size="sm" className="pagination-responsive">
            <Pagination.First onClick={() => setCurrentPage(1)} disabled={currentPage === 1} />
            <Pagination.Prev onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} />
            {generatePaginationItems()}
            <Pagination.Next onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} />
            <Pagination.Last onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} />
          </Pagination>
        </div>
      )}
    </div>
  );
};

export default SolutionsList; 