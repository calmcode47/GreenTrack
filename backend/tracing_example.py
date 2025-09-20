"""
Example: Modern OTLP-based OpenTelemetry tracing setup
Demonstrates production-ready configuration that works with Jaeger, Zipkin, and other OTLP backends
"""

import logging
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor

# Initialize logging before tracing operations
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def setup_otlp_tracing():
    """
    Modern OTLP-based tracing setup
    Works with Jaeger (via OTLP), Zipkin, and any OTLP-compatible backend
    """
    
    # Configure tracer provider with service resource
    provider = TracerProvider(
        resource=Resource.create({
            "service.name": "greentrack-auth",
            "service.version": "1.0.0",
            "environment": "production"
        })
    )
    trace.set_tracer_provider(provider)
    
    # Export to OTLP endpoint (Jaeger collector on port 4317)
    # For Jaeger: ensure OTLP is enabled (default in v1.47+)
    # For older Jaeger: set COLLECTOR_OTLP_ENABLED=true
    exporter = OTLPSpanExporter(
        endpoint="http://localhost:4317",  # gRPC endpoint
        insecure=True  # Use insecure connection for local development
    )
    
    # Add batch span processor for efficient export
    provider.add_span_processor(BatchSpanProcessor(exporter))
    
    logger.info("OTLP tracing configured - compatible with Jaeger, Zipkin, and other backends")

def setup_propagation():
    """
    Configure W3C propagation (default) with optional B3 compatibility
    """
    from opentelemetry.propagate import set_global_textmap
    from opentelemetry.propagators.composite import CompositePropagator
    from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator
    from opentelemetry.baggage.propagation import W3CBaggagePropagator
    
    # Default W3C propagation (equivalent to OTEL_PROPAGATORS="tracecontext,baggage")
    propagators = [
        TraceContextTextMapPropagator(),
        W3CBaggagePropagator(),
    ]
    
    # Optional: Add B3 for service mesh compatibility
    # from opentelemetry.propagators.b3 import B3MultiFormat
    # propagators.append(B3MultiFormat())
    
    set_global_textmap(CompositePropagator(propagators))
    logger.info("W3C Trace Context and Baggage propagation configured")

def example_usage():
    """Example of creating spans with the configured tracer"""
    
    # Get tracer for this module
    tracer = trace.get_tracer(__name__)
    
    # Create a span
    with tracer.start_as_current_span("auth.login") as span:
        span.set_attribute("user.email", "user@example.com")
        span.set_attribute("auth.method", "jwt")
        
        # Simulate some work
        import time
        time.sleep(0.1)
        
        span.set_attribute("auth.success", True)
        logger.info("Authentication span created")

if __name__ == "__main__":
    print("🔧 Setting up modern OTLP-based tracing...")
    
    try:
        setup_otlp_tracing()
        setup_propagation()
        
        print("✅ Tracing configured successfully!")
        print("\n📋 Configuration details:")
        print("  • OTLP exporter on http://localhost:4317")
        print("  • W3C Trace Context and Baggage propagation")
        print("  • Compatible with Jaeger, Zipkin, and other OTLP backends")
        print("\n🚀 Creating example span...")
        
        example_usage()
        
        print("✅ Example span created and exported!")
        
    except ImportError as e:
        print(f"❌ OpenTelemetry dependencies missing: {e}")
        print("💡 Install with: pip install opentelemetry-exporter-otlp")
    except Exception as e:
        print(f"❌ Setup failed: {e}")
