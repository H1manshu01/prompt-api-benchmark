import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe.skip('API e2e templates', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('User registration', () => {
    it('registers a new user', async () => {
      const payload = {
        email: 'new.user@example.com',
        password: 'Passw0rd!',
      };

      const response = await request(app.getHttpServer())
        .post('/users')
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          email: payload.email,
          createdAt: expect.any(String),
        }),
      );
    });
  });

  describe('Auth profile update', () => {
    it('updates the authenticated profile', async () => {
      const payload = {
        displayName: 'Sample User',
        bio: 'Building template coverage',
      };

      const response = await request(app.getHttpServer())
        .patch('/auth/profile')
        .set('Authorization', 'Bearer <sample-jwt>')
        .send(payload);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          displayName: payload.displayName,
          bio: payload.bio,
          updatedAt: expect.any(String),
        }),
      );
    });
  });

  describe('Product CRUD', () => {
    let createdProductId: string;

    it('creates a product', async () => {
      const payload = {
        name: 'Template Product',
        description: 'A product created inside the e2e template',
        price: 99.99,
      };

      const response = await request(app.getHttpServer())
        .post('/products')
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: payload.name,
          price: payload.price,
        }),
      );

      createdProductId = response.body.id;
    });

    it('retrieves a single product', async () => {
      const response = await request(app.getHttpServer()).get(
        `/products/${createdProductId}`,
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: createdProductId,
          name: expect.any(String),
          price: expect.any(Number),
        }),
      );
    });

    it('updates a product', async () => {
      const payload = {
        name: 'Updated Template Product',
        price: 129.99,
      };

      const response = await request(app.getHttpServer())
        .patch(`/products/${createdProductId}`)
        .send(payload);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: createdProductId,
          name: payload.name,
          price: payload.price,
        }),
      );
    });

    it('deletes a product', async () => {
      const response = await request(app.getHttpServer()).delete(
        `/products/${createdProductId}`,
      );

      expect(response.status).toBe(204);
      expect(response.body).toEqual({});
    });
  });

  describe('Product pagination', () => {
    it('returns paginated results', async () => {
      const response = await request(app.getHttpServer()).get(
        '/products?page=1&limit=5',
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual(
        expect.objectContaining({
          items: expect.any(Array),
          meta: expect.objectContaining({
            totalItems: expect.any(Number),
            itemCount: expect.any(Number),
            totalPages: expect.any(Number),
            currentPage: 1,
          }),
        }),
      );
    });
  });

  describe('Order creation', () => {
    it('submits a new order', async () => {
      const payload = {
        userId: 'sample-user-id',
        items: [
          {
            productId: 'sample-product-id',
            quantity: 2,
          },
        ],
      };

      const response = await request(app.getHttpServer())
        .post('/orders')
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          userId: payload.userId,
          items: expect.arrayContaining([
            expect.objectContaining({
              productId: payload.items[0].productId,
              quantity: payload.items[0].quantity,
            }),
          ]),
          status: expect.any(String),
        }),
      );
    });
  });
});
