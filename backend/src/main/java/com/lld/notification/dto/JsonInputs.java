package com.lld.notification.dto;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.core.JsonToken;
import com.fasterxml.jackson.databind.*;
import java.io.IOException;

/** Avoid Jackson's lossy float-to-long and string-to-boolean coercions for these API fields. */
public final class JsonInputs {
    private JsonInputs() {}
    public static final class RecipientId extends JsonDeserializer<Long> {
        @Override public Long deserialize(JsonParser parser, DeserializationContext context) throws IOException {
            if (parser.currentToken() != JsonToken.VALUE_NUMBER_INT)
                throw JsonMappingException.from(parser,"recipientId must be a JSON integer");
            try { return parser.getBigIntegerValue().longValueExact(); }
            catch (ArithmeticException error) { throw JsonMappingException.from(parser,"recipientId is outside the integer range"); }
        }
    }
    public static final class OptedIn extends JsonDeserializer<Boolean> {
        @Override public Boolean deserialize(JsonParser parser, DeserializationContext context) throws IOException {
            if (parser.currentToken() == JsonToken.VALUE_TRUE) return true;
            if (parser.currentToken() == JsonToken.VALUE_FALSE) return false;
            throw JsonMappingException.from(parser,"optedIn must be a JSON boolean");
        }
    }
}
