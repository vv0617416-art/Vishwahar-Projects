
from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.responses import Response, JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
import httpx

app = FastAPI(
    title="Smart Inventory API Gateway",
    version="1.0.0",
    description="Central API Gateway for Smart Inventory SaaS",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bearer = HTTPBearer(auto_error=False)

AUTH = "http://127.0.0.1:8001"
INVENTORY = "http://127.0.0.1:8002"
ORDERS = "http://127.0.0.1:8003"
NOTIFICATIONS = "http://127.0.0.1:8004"


class LoginBody(BaseModel):
    email: EmailStr
    password: str


async def forward(request: Request, base_url: str, path: str):
    url = f"{base_url}/{path.lstrip('/')}"

    if request.url.query:
        url += f"?{request.url.query}"

    headers = {
        k: v
        for k, v in request.headers.items()
        if k.lower() not in {
            "host",
            "content-length",
            "connection",
        }
    }

    body = await request.body()

    try:
        async with httpx.AsyncClient(timeout=20) as client:
            result = await client.request(
                request.method,
                url,
                headers=headers,
                content=body,
            )

        excluded = {
            "content-encoding",
            "transfer-encoding",
            "connection",
            "content-length",
        }

        response_headers = {
            k: v
            for k, v in result.headers.items()
            if k.lower() not in excluded
        }

        return Response(
            content=result.content,
            status_code=result.status_code,
            headers=response_headers,
        )

    except httpx.TimeoutException:
        return JSONResponse(
            status_code=504,
            content={"detail": "Backend service timed out"},
        )

    except httpx.RequestError:
        return JSONResponse(
            status_code=503,
            content={"detail": "Backend service unavailable"},
        )


def require_token(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Bearer token required",
        )

    return credentials


@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "healthy",
        "service": "api_gateway",
        "port": 8005,
    }


# ---------------- AUTH ----------------

@app.post("/auth/register", tags=["Authentication"])
async def register(request: Request):
    return await forward(
        request,
        AUTH,
        "auth/register",
    )


@app.post("/auth/login", tags=["Authentication"])
async def login(payload: LoginBody, request: Request):
    return await forward(
        request,
        AUTH,
        "auth/login",
    )


# ---------------- INVENTORY ----------------

@app.get("/inventory/products", tags=["Inventory"])
async def list_products(
    request: Request,
    token=Depends(require_token),
):
    return await forward(request, INVENTORY, "products")


@app.post("/inventory/products", tags=["Inventory"])
async def create_product(
    request: Request,
    token=Depends(require_token),
):
    return await forward(request, INVENTORY, "products")


@app.get("/inventory/products/low-stock", tags=["Inventory"])
async def low_stock(
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        INVENTORY,
        "products/low-stock",
    )


@app.get("/inventory/products/{product_id}", tags=["Inventory"])
async def get_product(
    product_id: int,
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        INVENTORY,
        f"products/{product_id}",
    )


@app.put("/inventory/products/{product_id}", tags=["Inventory"])
async def update_product(
    product_id: int,
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        INVENTORY,
        f"products/{product_id}",
    )


@app.delete("/inventory/products/{product_id}", tags=["Inventory"])
async def delete_product(
    product_id: int,
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        INVENTORY,
        f"products/{product_id}",
    )


@app.post(
    "/inventory/products/{product_id}/stock",
    tags=["Inventory"],
)
async def adjust_stock(
    product_id: int,
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        INVENTORY,
        f"products/{product_id}/stock",
    )


# ---------------- ORDERS ----------------

@app.post("/orders", tags=["Orders"])
async def create_order(
    request: Request,
    token=Depends(require_token),
):
    return await forward(request, ORDERS, "orders")


@app.get("/orders", tags=["Orders"])
async def list_orders(
    request: Request,
    token=Depends(require_token),
):
    return await forward(request, ORDERS, "orders")


@app.get("/orders/{order_id}", tags=["Orders"])
async def get_order(
    order_id: int,
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        ORDERS,
        f"orders/{order_id}",
    )


@app.patch(
    "/orders/{order_id}/status",
    tags=["Orders"],
)
async def update_order_status(
    order_id: int,
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        ORDERS,
        f"orders/{order_id}/status",
    )


# ---------------- NOTIFICATIONS ----------------

@app.post("/notifications", tags=["Notifications"])
async def create_notification(
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        NOTIFICATIONS,
        "notifications/",
    )


@app.get("/notifications", tags=["Notifications"])
async def list_notifications(
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        NOTIFICATIONS,
        "notifications/",
    )


@app.patch(
    "/notifications/{notification_id}/read",
    tags=["Notifications"],
)
async def mark_notification_read(
    notification_id: int,
    request: Request,
    token=Depends(require_token),
):
    return await forward(
        request,
        NOTIFICATIONS,
        f"notifications/{notification_id}/read",
    )
